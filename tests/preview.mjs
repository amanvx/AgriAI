// Serve the Vercel build and invoke the same two functions on loopback.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import weather from '../api/weather.js';
import mandi from '../api/mandi.js';

const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript',
  '.mjs':'text/javascript','.wasm':'application/wasm','.jpg':'image/jpeg',
  '.json':'application/json','.woff2':'font/woff2'};
const server = createServer(async (req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname;
  if (path==='/api/weather') return weather(req,res);
  if (path==='/api/mandi') return mandi(req,res);
  const file = path==='/' ? '/index.html' : path;
  if (!/^\/[a-zA-Z0-9_.\/-]+$/.test(file) || file.includes('..')) return res.writeHead(400).end();
  try {
    const bytes = await readFile('dist'+file);
    res.writeHead(200,{'Content-Type':types[extname(file)] || 'application/octet-stream'}).end(bytes);
  } catch { res.writeHead(404).end(); }
});
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port));
