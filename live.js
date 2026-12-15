'use strict';

const byId = id => document.getElementById(id);
const valueOf = id => byId(id).value.trim();
const put = (id, text) => { byId(id).textContent = text; };
const money = n => Number.isFinite(n) ? '₹' + n.toLocaleString('en-IN', {maximumFractionDigits:2}) : '—';
const titleCase = text => text.replaceAll('_',' ').replace(/\b\w/g, c => c.toUpperCase());
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const stateNames = {UP:'Uttar Pradesh', MP:'Madhya Pradesh', AP:'Andhra Pradesh'};
const stateName = code => stateNames[code] || code;
const farm = () => ({
  state: AppState.profile.state || 'Uttar Pradesh',
  district: AppState.profile.district?.trim() || (AppState.profile.state ? '' : 'Varanasi'),
  crop: AppState.profile.crop || 'rice'
});

async function requestFeed(endpoint, params) {
  try {
    const r = await fetch('/api/' + endpoint + '?' + new URLSearchParams(params),
      {signal:AbortSignal.timeout(32000)});
    if (r.ok) return await r.json();
  } catch { /* unavailable is a separate state from zero */ }
  return {available:false};
}

async function getMandi(crop, state, district = '', history = false) {
  const m = await requestFeed('mandi', {crop, state, district, history:history?'1':'0'});
  if (!m.available) return {...m, state, mandiName:'No recent quote', advice:'Check your local mandi for a current quote.'};
  m.advice = m.commodity + ' · ' + m.area + ' · ' + m.date + ': ' + money(m.modalPrice) +
    '/q average modal price. Compare the same grade after transport costs.';
  return m;
}

function sky(code) {
  if (code === 0) return ['☀️','Clear'];
  if (code <= 3) return ['⛅','Cloudy'];
  if (code <= 48) return ['🌫️','Fog'];
  if (code >= 95) return ['⛈️','Thunderstorms'];
  if ((code >= 71 && code <= 77) || code >= 85) return ['🌨️','Snow'];
  return ['🌧️','Rain'];
}

async function getWeather({state,district}, gps) {
  const w = await requestFeed('weather', {state, district, ...gps});
  if (!w.available) return {...w, condition:'Unavailable', sprayWindow:'Check local conditions first.'};
  [w.icon,w.condition] = sky(w.code);
  w.days.forEach(d => { d.icon = sky(d.code)[0]; });
  w.forecast = w.days.some(d=>d.temp>40) ? 'very-hot' :
    w.days.filter(d=>d.rain>=1).length>=2 ? 'rainy' :
    w.days.some(d=>d.rain>0) ? 'mixed' : w.days[0].temp < 24 ? 'cool' : 'sunny';
  w.sprayWindow = w.place + ' · Open-Meteo ' + w.asOf.replace('T',' ') + ' IST · Wind ' + w.windSpeed + ' km/h';
  return w;
}

function autofill(id, next) {
  const input = byId(id);
  if (!input.dataset.manual) input.value = next ?? '';
}

function fillWeather(w) {
  for (const prefix of ['w','de']) {
    for (const [field,key] of [['temp','temp'],['rain','rainWeek'],['humidity','humidity']])
      autofill(prefix + '-' + field, w[key]);
  }
  autofill('w-forecast',w.forecast);
}

let dashboardVersion = 0;
async function updateDashboardStats() {
  const version = ++dashboardVersion;
  const {state, district, crop} = farm();
  const current = () => dashboardVersion === version;
  const location = district || state;
  put('stat-price','₹--');
  put('stat-price-delta',titleCase(crop) + ' · ' + state);
  put('stat-temp','--°C');
  put('stat-weather-desc',location);
  put('header-weather',location);
  put('market-update',state);
  put('weather-location','🌡️ ' + location + ' · Fetching weather…');
  const forecasts = getWeather({state,district}).then(w => {
    if (!current()) return;
    fillWeather(w);
    put('stat-temp',w.available ? w.temp + '°C' : '—');
    put('stat-weather-desc',w.available ? w.place + ' · ' + w.condition : 'Weather unavailable');
    put('header-weather',w.available ? w.temp + '°C · ' + w.place : 'Weather unavailable');
    put('weather-location',w.available ? '🌡️ ' + w.place + ' · Open-Meteo ' + w.asOf.replace('T',' ') + ' IST' :
      w.reason || '🌡️ Weather unavailable · Retry or enter local readings');
  });
  const crops = ['rice','wheat','onion','cotton','soybean'];
  const icons = ['🌾','🌽','🧅','🌿','🫘'];
  if (!crops.includes(crop)) { crops[4] = crop; icons[4] = '🌾'; }
  const prices = crops.map(async (key,i) => {
    const row = byId('mini-market').children[i];
    row.children[0].textContent = icons[i] + ' ' + titleCase(key);
    row.children[1].textContent = '…';
    row.children[2].textContent = '';
    const m = await getMandi(key,state);
    if (!current()) return;
    row.children[1].textContent = money(m.modalPrice);
    row.children[2].className = 'mm-change ' + (m.available ? 'up' : 'flat');
    row.children[2].textContent = m.available ? m.date.slice(5).split('-').reverse().join('/') : 'No quote';
    row.title = m.available ? m.advice : 'No recent quote for ' + state;
    if (key === crop) {
      put('stat-price',money(m.modalPrice));
      put('stat-price-delta',titleCase(key) + ' · ' + (m.date || 'No quote') + ' /q');
    }
  });
  await Promise.all([forecasts,...prices]);
}

function setupLive() {
  for (const id of ['w-temp','w-rain','w-humidity','w-forecast','de-temp','de-rain','de-humidity','de-market','de-health']) {
    byId(id).addEventListener('input', e => {
      if (e.target.value) e.target.dataset.manual = '1';
      else delete e.target.dataset.manual;
    });
  }
  const states = [...byId('p-state').options].map(o=>o.value).filter(Boolean);
  for (const id of ['m-state','flow-state']) {
    for (const state of states) {
      if (![...byId(id).options].some(o=>stateName(o.value)===state))
        byId(id).add(new Option(state,state));
    }
  }
  byId('flow-crop').addEventListener('change', () => {
    byId('flow-crop').dataset.manual='1';
  });
  for (const id of ['flow-state','flow-district']) byId(id).addEventListener('input', () => {
    EndToEndFlowManager.gps = null;
    put('flow-gps-status','');
    if (id === 'flow-state') byId('flow-district').value = '';
  });
  byId('de-crop').addEventListener('change', () => {
    delete byId('de-market').dataset.manual;
    byId('de-market').value = 'normal';
  });
  byId('de-market').value = 'normal';
  for (const card of document.querySelectorAll('#market-results .dash-grid .card')) {
    card.style.minWidth = '0';
  }
  for (const id of ['d-crop','d-description','d-symptom-type']) {
    byId(id).addEventListener('input', () => {
      diseaseVersion++;
      diseaseScan = null;
      byId('disease-vision-result').style.display='none';
      byId('disease-results').classList.remove('visible');
    });
  }
  try {
    const saved = JSON.parse(localStorage.getItem('agriai.farm') || 'null');
    if (saved) {
      for (const key of ['farmer-name','district','village','state','crop','soil','acres','stage'])
        byId('p-' + key).value = saved[key === 'farmer-name' ? 'name' : key] || '';
      saveProfile(true);
    } else updateDashboardStats();
  } catch { updateDashboardStats(); }
  setInterval(() => { if (!document.hidden) updateDashboardStats(); },600000);
}

function syncFarm(profile) {
  try { localStorage.setItem('agriai.farm',JSON.stringify(profile)); } catch {}
  for (const id of ['w-temp','w-rain','w-humidity','w-forecast','de-temp','de-rain','de-humidity','de-market'])
    delete byId(id).dataset.manual;
  const {state,district,crop} = farm();
  byId('flow-state').value = state;
  byId('flow-district').value = district;
  EndToEndFlowManager.gps = null;
  put('flow-gps-status','');
  byId('m-state').value = [...byId('m-state').options].find(o=>stateName(o.value)===state)?.value || '';
  for (const p of ['w','de','d','m','f']) {
    byId(p+'-crop').value = crop;
    if (profile.stage && byId(p+'-stage')) byId(p+'-stage').value = profile.stage;
  }
  byId('flow-crop').value = titleCase(crop);
  delete byId('flow-crop').dataset.manual;
  put('stat-health-delta','Scan a leaf for a result');
  const stageIndex = ['seedling','vegetative','','flowering','fruiting','harvest'].indexOf(profile.stage);
  if (profile.stage && stageIndex >= 0) byId('flow-stage').selectedIndex = stageIndex;
  if (profile.soil) byId('flow-soil').selectedIndex = {alluvial:0,red:2,sandy:3,loamy:3,clay:4}[profile.soil] ?? 0;
  if (profile.acres) byId('f-acres').value = profile.acres;
  if (profile.soil) byId('f-soil').value = profile.soil;
  document.querySelectorAll('.result-container').forEach(node=>node.classList.remove('visible'));
  byId('flow-result-section').style.display = 'none';
  updateDashboardStats();
}

async function analyzeWeather() {
  const btn = byId('weather-analyze-btn');
  setButtonLoading(btn,true);
  byId('weather-results').classList.remove('visible');
  try {
    const w = await getWeather(farm());
    if (w.available) {
      fillWeather(w);
      put('weather-location','🌡️ ' + w.place + ' · Open-Meteo ' + w.asOf.replace('T',' ') + ' IST');
    } else {
      put('weather-location',w.reason || '🌡️ Live forecast unavailable · Enter local readings');
    }
    if (['w-temp','w-humidity','w-rain','w-forecast'].some(id=>!valueOf(id) || !byId(id).checkValidity()))
      return showToast('Check your location and weather readings.','warn');
    renderWeatherResults({crop:valueOf('w-crop'),stage:valueOf('w-stage'),
      temp:+valueOf('w-temp'),rain:+valueOf('w-rain'),humidity:+valueOf('w-humidity'),
      forecast:valueOf('w-forecast'),forecastData:w.days || []});
    if (!w.available) put('weather-forecast-row','No forecast available. Actions use your entered conditions.');
    byId('weather-results').scrollIntoView({behavior:'smooth'});
  } finally { setButtonLoading(btn,false); }
}

async function analyzeMarket() {
  const btn = byId('market-analyze-btn');
  const crop = valueOf('m-crop'), state = stateName(valueOf('m-state'));
  const offer = +valueOf('m-price'), qty = +valueOf('m-qty');
  byId('market-results').classList.remove('visible');
  if (!byId('m-price').checkValidity() || !byId('m-qty').checkValidity())
    return showToast('Check price and quantity.','warn');
  setButtonLoading(btn,true);
  try {
    const m = await getMandi(crop,state,'',true);
    if (crop !== valueOf('m-crop') || state !== stateName(valueOf('m-state'))) return;
    put('market-rec-eyebrow','Agmarknet · ' + (m.commodity || titleCase(crop)) + ' · ' + state);
    const diff = offer - m.modalPrice;
    byId('market-rec-box').className = 'rec-box ' + (diff>=0 ? 'sell' : 'hold');
    put('market-rec-word',!m.available ? 'NO QUOTE' : !offer ? 'MARKET SUMMARY' : diff >= 0 ? 'AT OR ABOVE AVERAGE' : 'BELOW AVERAGE');
    put('market-rec-reason',m.available ? m.date + ' · ' + m.rows.length + ' reported quotes. ' +
      (offer ? (diff===0 ? 'Your offer matches the average modal price.' :
        'Your offer is ' + money(Math.abs(diff)) + '/q ' + (diff < 0 ? 'below' : 'above') + ' the average modal price.') :
        'Average modal price ' + money(m.modalPrice) + '/q. Compare the same grade after transport costs.')
      : 'No recent price available for this crop and state. Check your local mandi.');
    put('price-min',money(m.min));
    put('price-max',money(m.max));
    put('price-expected',money(m.modalPrice));
    put('mandi-tbody','');
    put('price-svg','');
    put('market-strategy-list','');
    put('chart-label-txt',m.available ? 'Average modal price ₹/q · ' + m.series.length + ' reporting days' : 'No price history available');
    if (m.available) {
      drawPriceChart(m.series.map(r=>r.price),m.series.map(r=>r.date.slice(5).split('-').reverse().join('/')));
      for (const row of m.rows) {
        const tr = byId('mandi-tbody').insertRow();
        tr.title = row.district + ' · ' + row.variety + ' · ' + row.date;
        for (const text of [row.name, money(row.min), money(row.max), money(row.modal), row.variety])
          tr.insertCell().textContent = text;
        tr.cells[3].className = 'tbl-price';
      }
      const tips = [qty ? 'Gross value for ' + qty + ' q at ' + (offer ? 'your offer' : 'the mean modal rate') + ': ' + money(qty*(offer || m.modalPrice)) : 'Enter your quantity to calculate gross value.',
        'Compare ' + valueOf('m-season') + ' crop grades, transport costs and fees with the dated quotes above.',
        valueOf('m-storage') === 'no' ? 'Compare same-day buyers if storage is unavailable.' : 'Include storage fees and spoilage when comparing offers.',
        'Agmarknet via data.gov.in and India API · Government Open Data License – India'];
      for (const text of tips) {
        const tip = document.createElement('li');
        tip.textContent = text;
        byId('market-strategy-list').append(tip);
      }
    }
    byId('market-results').classList.add('visible');
    byId('market-results').scrollIntoView({behavior:'smooth'});
  } finally { setButtonLoading(btn,false); }
}

const cropAliases = {corn:'maize', eggplant:'brinjal'};
const plants = {
  apple:['सेब','Malus domestica'], rice:['धान','Oryza sativa'], wheat:['गेहूँ','Triticum'],
  maize:['मक्का','Zea mays'], tomato:['टमाटर','Solanum lycopersicum'], potato:['आलू','Solanum tuberosum'],
  soybean:['सोयाबीन','Glycine max'], banana:['केला','Musa'], brinjal:['बैंगन','Solanum melongena'],
  mango:['आम','Mangifera indica'], guava:['अमरूद','Psidium guajava'], coffee:['कॉफ़ी','Coffea'],
  garlic:['लहसुन','Allium sativum'], cabbage:['पत्ता गोभी','Brassica oleracea'],
  cauliflower:['फूल गोभी','Brassica oleracea'], ginger:['अदरक','Zingiber officinale'],
  tobacco:['तम्बाकू','Nicotiana'], citrus:['नींबू','Citrus']
};

let visionWorker;
let scanQueue = Promise.resolve();
function browserVision(rgb) {
  const task = scanQueue.then(() => new Promise((resolve, reject) => {
    visionWorker ??= new Worker('/vision-worker.mjs', {type:'module'});
    const fail = () => {
      clearTimeout(timer);
      visionWorker?.terminate();
      visionWorker = null;
      reject(new Error('Could not load the leaf model. Check your connection and use a current browser.'));
    };
    const timer = setTimeout(fail, 100000);
    visionWorker.onerror = fail;
    visionWorker.onmessage = ({data}) => {
      clearTimeout(timer);
      if (data.error) return fail();
      resolve(data);
    };
    visionWorker.postMessage(rgb, [rgb.buffer]);
  }));
  scanQueue = task.catch(() => {});
  return task;
}

async function inferLeaf(rgb) {
  if (document.documentElement.dataset.vision === 'browser') return browserVision(rgb);
  const response = await fetch('/api/vision',{method:'POST',headers:{'Content-Type':'application/octet-stream'},
    body:rgb,signal:AbortSignal.timeout(35000)});
  if (!response.ok) throw new Error('Local classifier unavailable. Check Python and ONNX Runtime, then retry.');
  return response.json();
}

async function classifyLeaf(src) {
  const image = new Image();
  image.src = src;
  try { await image.decode(); } catch { throw new Error('Choose a readable JPG, PNG or WebP leaf photo.'); }
  if (Math.min(image.naturalHeight,image.naturalWidth)<64) throw new Error('Use a larger image with clear leaf detail.');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 224;
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(image,0,0,224,224);
  const pixels = context.getImageData(0,0,224,224).data;
  const rgb = new Uint8Array(224*224*3);
  for (let i=0,j=0; i<pixels.length; i+=4) {
    rgb[j++] = pixels[i]; rgb[j++] = pixels[i+1]; rgb[j++] = pixels[i+2];
  }
  const output = await inferLeaf(rgb);
  if (!output.label) throw new Error(output.reason);
  const [plant, status] = output.label.split('__');
  const key = cropAliases[plant] || plant;
  const crop = titleCase(key);
  const condition = titleCase(status);
  const [cropHindi,botanical] = plants[key] || ['AgriVision',crop];
  const healthy = status === 'healthy';
  const lookup = (DISEASE_DB[key] || []).find(item => {
    const name = item.name.toLowerCase().split(' (')[0].replace(key+' ','');
    return name === condition.toLowerCase();
  });
  return {key, crop, cropHindi, botanical, condition, healthy, organ:'Leaf', confidence:output.confidence,
    severity:healthy?'Healthy':'Possible disease', pathogen:healthy?'None predicted':lookup?.cause || 'Requires confirmation',
    cellularImpact:'Check the crop identification before using this result. The bars show pixel colours, not disease severity.',
    healthyPercent:output.green, chlorosisPercent:output.yellow, necrosisPercent:100-output.green-output.yellow,
    hotspots:output.hotspots, symptomSummary:'AgriVision photo classification, subject to field verification.',
    symptomDropdownValue:healthy ? '' : /curl/.test(status)?'leaf-curl':/rust/.test(status)?'red-rust':
      /mildew/.test(status)?'white-powder':/mosaic|yellow/.test(status)?'yellow-leaves':
      /rot/.test(status)?'stem-rot':/blight|spot|scab|blast/.test(status)?'brown-spots':''};
}

function selectDetectedCrop(id, vision) {
  const select = byId(id);
  const value = id === 'flow-crop' ? vision.crop : vision.key;
  if (![...select.options].some(o=>o.value===value)) select.add(new Option(vision.crop,value));
  select.value = value;
}

function photoAdvice(v) {
  const review = v.healthy ? 'No disease predicted in this photo. Check other leaves for symptoms.' :
    'Possible ' + v.condition + '. Photograph nearby plants and confirm with your local crop adviser.';
  const notes = /virus|mosaic|curl|tungro/i.test(v.condition) ?
    'Check nearby plants for similar patterns and insect activity.' :
    /blight|spot|rust|mildew|scab|blast/i.test(v.condition) ?
      'Compare both leaf surfaces and note whether spots spread after wet weather.' :
      'Check the whole plant, including new growth, and record any changes.';
  return {name:v.crop + ' ' + v.condition, hindi:v.cropHindi + ' · AgriVision', cause:review,
    confidence:v.confidence, urgency:v.healthy?'low':'medium', photo:true,
    organic:[review,notes], chemical:['A photo alone cannot establish a treatment. Confirm the cause with an agronomist before selecting a product.'],
    prevention:['Clean tools between plants. Record the number of affected plants and where symptoms occur.'],
    cost:['Verify the cause before buying inputs. Keep photos and field observations for your extension officer.']};
}

let diseaseScan, diseaseVersion = 0;
function rememberScan(v) {
  put('stat-health',v.healthy?'Clear':'Review');
  put('stat-health-delta',v.crop + ' · ' + v.condition);
  if (v.key === valueOf('de-crop') && !byId('de-health').dataset.manual)
    byId('de-health').value = v.healthy ? 'good':'average';
}

function analyzeDiseases() {
  const crop = valueOf('d-crop'), symptom = valueOf('d-symptom-type');
  const affected = +valueOf('d-affected');
  if (diseaseScan?.key === crop) {
    renderDiseaseResults([photoAdvice(diseaseScan)],affected);
    return;
  }
  if (!crop || !symptom) return showToast('Select a crop and symptom, or upload a leaf photo.','warn');
  const terms = [symptom.replaceAll('-',' '), ...symptom.split('-'), ...valueOf('d-description').toLowerCase().split(/\W+/)]
    .filter(s=>s.length>=3);
  const ranked = (DISEASE_DB[crop] || []).map(entry => {
    const matches = entry.symptoms.filter(s=>terms.some(t=>s.includes(t)||t.includes(s))).length;
    const conditions = [valueOf('d-weather-cond'),valueOf('d-spread')].filter(c=>entry.triggers.includes(c)).length;
    const stage = Number(entry.stages.includes(valueOf('d-stage')));
    return {...entry, matches, confidence:Math.round(100*(matches+conditions+stage)/(entry.symptoms.length+3)),
      chemical:['Confirm this symptom match with a local crop specialist before considering treatment.']};
  }).filter(r=>r.matches).sort((a,b)=>b.confidence-a.confidence).slice(0,3);
  if (!ranked.length) {
    byId('disease-results').classList.remove('visible');
    return showToast('No reliable symptom match. Upload a clear leaf photo or check with a crop adviser.','warn');
  }
  renderDiseaseResults(ranked,affected);
}

async function runReport(manager) {
  const button = byId('btn-flow-execute');
  if (button.disabled) return;
  const leafImage = manager.currentLeafImage;
  if (!leafImage) return showToast('Upload a leaf photo or choose a sample.','warn');
  const crop = valueOf('flow-crop'), stage = valueOf('flow-stage'), soil = valueOf('flow-soil');
  const state = valueOf('flow-state'), district = valueOf('flow-district');
  const notes = valueOf('flow-notes');
  const progress = (n,status,msg) => {manager.updatePipelineStep(n,status,msg); manager.setStepperState(n);};
  setButtonLoading(button,true);
  byId('flow-result-section').style.display='none';
  byId('flow-pipeline-card').style.display='block';
  byId('flow-pipeline-card').scrollIntoView({behavior:'smooth',block:'nearest'});
  try {
    for (let i=1;i<=5;i++) manager.updatePipelineStep(i,'waiting','Pending');
    progress(1,'completed',[crop,district,state].filter(Boolean).join(' · '));
    progress(2,'active','Running local image classifier…');
    const vision = await manager.scan;
    if (!vision || leafImage !== manager.currentLeafImage) throw new Error('Check the photo analysis. Use a different leaf image if unsure.');
    if (vision.crop !== crop) throw new Error('Photo suggests ' + vision.crop + '. Confirm the crop or choose another photo.');
    progress(2,'completed',vision.condition + ' · ' + vision.confidence + '%');
    progress(3,'active','Checking Open-Meteo…');
    const [weather, mandi] = await Promise.all([getWeather({state,district},manager.gps),getMandi(crop,state,district)]);
    if (leafImage !== manager.currentLeafImage || crop!==valueOf('flow-crop') || state!==valueOf('flow-state') ||
        district!==valueOf('flow-district') || stage!==valueOf('flow-stage') || soil!==valueOf('flow-soil') || notes!==valueOf('flow-notes'))
      throw new Error('Inputs changed. Run the report again.');
    progress(3,'completed',weather.available ? weather.temp + '°C · ' + weather.place : 'Weather unavailable');
    progress(4,'completed',mandi.available ? money(mandi.modalPrice) + '/q · ' + mandi.date : 'No recent market quote');
    const a = photoAdvice(vision);
    const report = {problemName:a.name, pathogen:vision.pathogen, confidencePercent:vision.confidence,
      urgency:a.urgency, aiSource:'AgriVision · Local ONNX', organicActions:a.organic, chemicalActions:a.chemical,
      preventionTips:a.prevention, costSavingAdvice:a.cost,
      cause:esc(a.cause + ' ' + stage + ' · ' + soil + (notes ? ' · Field notes: ' + notes : '')),
      finalVerdict:{immediateActionToday:a.organic[0], timeline48h:a.organic[1] + (weather.available ?
        ' Next two days: ' + weather.days.slice(0,2).map(d=>d.date + ' ' + d.rain + ' mm').join(', ') + '.' :
        ' Check local weather.'), marketDecision:mandi.advice}};
    progress(5,'completed',report.aiSource);
    manager.renderResultSection(report,{crop,stage,soil,state,district:district||state,weather,mandi,leafImage,vision});
    manager.setStepperState(5,true);
    if (!manager.selectedSample) rememberScan(vision);
  } catch (err) { showToast(err.message,'warn'); }
  finally {
    byId('flow-pipeline-card').style.display='none';
    setButtonLoading(button,false);
  }
}

async function analyzeDecision() {
  const btn=byId('decision-analyze-btn');
  setButtonLoading(btn,true);
  const crop=valueOf('de-crop');
  try {
    const [w,m]=await Promise.all([getWeather(farm()),getMandi(crop,farm().state,'',true)]);
    if (valueOf('de-crop')!==crop) return;
    if (w.available) fillWeather(w);
    if (['de-temp','de-humidity','de-rain'].some(id=>!valueOf(id))) return showToast('Enter local weather or check your profile location.','warn');
    const previous=m.series?.at(-2)?.price;
    const change=previous ? m.modalPrice/previous-1 : null;
    autofill('de-market',change>0.01?'rising':change< -0.01?'falling':'normal');
    renderDecisionResults({crop,stage:valueOf('de-stage'),health:valueOf('de-health'),temp:+valueOf('de-temp'),
      rain:+valueOf('de-rain'),humidity:+valueOf('de-humidity'),market:valueOf('de-market'),
      soilHealth:valueOf('de-soil-health'),budget:valueOf('de-budget'),quote:m});
    if (!byId('de-market').dataset.manual && change===null)
      document.querySelectorAll('#de-situation-cards .ss-value')[4].textContent='No trend available';
  } finally { setButtonLoading(btn,false); }
}
