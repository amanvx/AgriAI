import { copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises';

// Only client assets belong in the public directory.
await mkdir('dist', { recursive: true });
for (const name of ['fonts','samples','app.js','live.js','studio.js','style.css',
                    'fonts.css','studio.css','vision-worker.mjs']) {
  await cp(name, 'dist/' + name, { recursive: true });
}
await copyFile('model/inference_config.json', 'dist/inference_config.json');
for (const name of ['ort.wasm.min.mjs','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm']) {
  await copyFile('node_modules/onnxruntime-web/dist/' + name, 'dist/' + name);
}
const html = await readFile('index.html', 'utf8');
await writeFile('dist/index.html', html
  .replace('<html lang="en"', '<html data-vision="browser" lang="en"')
  .replace('Local ONNX inference with a Node.js and Python server', 'ONNX inference in a browser worker')
  .replace('Node.js feeds and Python inference on this computer', 'Node.js feeds and on-device ONNX Runtime Web')
  .replace('Local Server', 'Browser inference'));
