import * as ort from './ort.wasm.min.mjs';

// Same pinned model and preprocessing as download_model.py and classify.py.
const url = 'https://huggingface.co/hojayfa-sir/agrivision-plant-disease/resolve/7deb7d3424a7e52fd40b5d366faddf47438364a7/agrivision_int8.onnx';
const checksum = 'ee2239c3e679b98a224a19944e6eddefd900841acee112bf745b6558c8e4759b';
ort.env.wasm.numThreads = 1;
let model;

async function load() {
  const config = await fetch('/inference_config.json').then(r => r.json());
  const response = await fetch(url, {credentials:'omit', referrerPolicy:'no-referrer'});
  if (!response.ok) throw new Error('Model download failed');
  const buffer = await response.arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
  if (Array.from(digest,n=>n.toString(16).padStart(2,'0')).join('') !== checksum)
    throw new Error('Model checksum mismatch');
  const session = await ort.InferenceSession.create(buffer,{executionProviders:['wasm']});
  return {config, session};
}

async function classify(rgb) {
  model ??= load();
  const {config,session} = await model;
  const n = 224*224, input = new Float32Array(6*n);
  let green=0, yellow=0, brown=0, sum=0, squares=0;
  const blocks = new Uint16Array(49);
  for (let i=0; i<n; i++) {
    const x=i%224, y=Math.floor(i/224);
    for (let c=0; c<3; c++) {
      const value = (rgb[3*i+c]/255-config.mean[c])/config.std[c];
      input[c*n+i] = input[(c+3)*n+i+223-2*x] = value;
    }
    const r=rgb[i*3], g=rgb[i*3+1], b=rgb[i*3+2], gray=(r+g+b)/3;
    sum+=gray;
    squares+=gray*gray;
    const isGreen=g>r*1.04 && g>b*1.08 && g>32;
    const isYellow=!isGreen && r>95 && g>=r*.78 && g>b*1.35;
    const isBrown=r>45 && g<r*.78 && g>r*.36 && g>b*1.12;
    green+=isGreen;
    yellow+=isYellow;
    brown+=isBrown;
    if (isYellow || isBrown) blocks[(y>>5)*7+(x>>5)]++;
  }
  const area=green+yellow+brown;
  if (area<n*.05 || squares/n-(sum/n)**2<100)
    return {label:null, reason:'Insufficient leaf detail. Photograph one leaf in natural light.'};
  const {logits} = await session.run({image:new ort.Tensor('float32',input,[2,3,224,224])});
  const scores = config.classes.map((_,i)=>
    (logits.data[i]+logits.data[i+config.classes.length])/(2*config.temperature));
  const peak = Math.max(...scores);
  const confidence = 1/scores.reduce((total,v)=>total+Math.exp(v-peak),0);
  if (confidence<config.abstain_threshold)
    return {label:null, reason:'Uncertain result. Try a closer, sharper photo of a single leaf.'};
  const hotspots=Array.from(blocks,(count,i)=>({count,i})).filter(p=>p.count>1024*.33)
    .map(({count,i})=>({x:i%7/7,y:Math.floor(i/7)/7,w:1/7,h:1/7,label:'Colour',conf:Math.round(count*100/1024)}))
    .sort((a,b)=>b.conf-a.conf).slice(0,6);
  return {label:config.classes[scores.indexOf(peak)], confidence:+(100*confidence).toFixed(2),
    green:Math.round(100*green/area),yellow:Math.round(100*yellow/area),hotspots};
}

self.onmessage = async ({data}) => {
  try { self.postMessage(await classify(data)); }
  catch (error) { console.error(error.message); self.postMessage({error:true}); }
};
