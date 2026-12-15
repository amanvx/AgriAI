import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mandi, weather } from './feeds.mjs';

let active = 0;
async function classify(req) {
  if (req.headers['content-type'] !== 'application/octet-stream' ||
      Number(req.headers['content-length']) !== 224*224*3 || active >= 3) {
    throw new Error('Invalid frame or classifier busy');
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  active++;
  try {
    return await new Promise((resolve, reject) => {
      const worker = spawn(process.env.PYTHON || 'python',
        [fileURLToPath(new URL('classify.py', import.meta.url))],
        {windowsHide:true, timeout:30000, stdio:['pipe','pipe','inherit']});
      let result = '';
      worker.on('error', reject);
      worker.stdin.on('error', reject);
      worker.stdout.on('data', chunk => { result += chunk; });
      worker.once('close', code => {
        if (code !== 0) return reject(new Error('Classifier failed'));
        try { resolve(JSON.parse(result)); } catch (err) { reject(err); }
      });
      worker.stdin.end(Buffer.concat(chunks));
    });
  } finally { active--; }
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};
const files = new Set(['/index.html', '/style.css', '/fonts.css', '/app.js']);
files.add('/live.js');
files.add('/studio.css');
files.add('/studio.js');
for (const name of await readdir(new URL('./samples/', import.meta.url))) {
  if (name.endsWith('.jpg')) files.add('/samples/' + name);
}
types['.jpg'] = 'image/jpeg';
for (const font of await readdir(new URL('./fonts/', import.meta.url))) {
  if (/\.(woff2|txt)$/.test(font)) files.add('/fonts/' + font);
}

const server = createServer(async (req, res) => {
  const hosts = ['127.0.0.1','localhost'].map(h => h + ':' + server.address().port);
  if (!hosts.includes(req.headers.host) ||
      (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host))
    return res.writeHead(403).end();
  if (req.url.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    const {pathname, searchParams} = new URL(req.url, 'http://localhost');
    const params = Object.fromEntries(searchParams);
    try {
      if (pathname === '/api/vision' && req.method === 'POST') {
        return res.end(JSON.stringify(await classify(req)));
      }
      if (req.method !== 'GET' || !/^[A-Za-z &]{2,48}$/.test(params.state || '') ||
          !/^[\p{L}\p{M} .()'-]{0,75}$/u.test(params.district || ''))
        return res.writeHead(400).end('{}');
      if (pathname === '/api/weather') return res.end(JSON.stringify(await weather(params)));
      if (pathname === '/api/mandi' && /^[a-z]{2,24}$/i.test(params.crop || ''))
        return res.end(JSON.stringify(await mandi(params)));
      return res.writeHead(400).end('{}');
    } catch (err) {
      console.error(pathname, err.message);
      return res.writeHead(503).end('{"available":false}');
    }
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  }
  const path = req.url.split('?')[0];
  const file = path === '/' ? '/index.html' : path;
  if (!files.has(file)) return res.writeHead(404).end('Not found');
  try {
    const data = await readFile(new URL('.' + file, import.meta.url));
    res.writeHead(200, {
      'Content-Type': types[extname(file)],
      'Cache-Control': 'no-cache',
      'Content-Length': data.length
    });
    res.end(data);
  } catch {
    res.writeHead(500).end('Could not read site asset');
  }
});

server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
  console.log('http://127.0.0.1:' + server.address().port);
});
