const minutes = 60000;
const cache = new Map();

async function data(endpoint, params, lifetime) {
  const url = endpoint + '?' + new URLSearchParams(params);
  const previous = cache.get(url);
  if (previous?.until > Date.now()) return previous.value;
  if (cache.size >= 256) cache.delete(cache.keys().next().value);
  const value = (async () => {
    let response;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        response = await fetch(url, {signal: AbortSignal.timeout(6500)});
        if (response.status < 500) break;
      } catch (err) { if (attempt) throw err; }
      if (!attempt) await new Promise(resolve => setTimeout(resolve, 350));
    }
    if (!response.ok) throw new Error('Feed returned ' + response.status);
    return response.json();
  })();
  cache.set(url, {value, until: Date.now() + lifetime});
  try { return await value; }
  catch (err) { cache.delete(url); throw err; }
}

const names = {
  bajra: 'Bajra(Pearl Millet/Cumbu)', jowar: 'Jowar(Sorghum)', ragi: 'Ragi(Finger Millet)',
  barley: 'Barley(Jau)', chana: 'Bengal Gram(Gram)(Whole)', arhar: 'Red gram/Arhar/Tur(whole)',
  moong: 'Green Gram(Moong)(Whole)', urad: 'Black Gram(Urd Beans)(Whole)',
  masoor: 'Lentil(Masur)(Whole)', soybean: 'Soyabean', pea: 'Peas(Dry)',
  sunflower: 'Sunflower/Sunflower Seed', sesame: 'Sesamum(Sesame,Gingelly,Til)',
  chilli: 'Green Chilli', ginger: 'Ginger(Green)', okra: 'Bhindi(Ladies Finger)',
  citrus: 'Lemon'
};
const clean = text => String(text || '').replace(/[<>&"']/g, '').trim().slice(0, 90);
const same = (a,b) => a?.toLowerCase() === b?.toLowerCase();
const mean = rows => Math.round(rows.reduce((sum, r) => sum + r.modal, 0) / rows.length * 100) / 100;

export async function mandi({crop, state, district = '', history}) {
  const key = crop.toLowerCase();
  const commodity = Object.hasOwn(names, key) ? names[key] : key[0].toUpperCase() + key.slice(1);
  const getRows = async date => {
    const result = await data('https://api.dharun.dev/v1/mandi',
      {state, commodity, limit: 1000, ...(date ? {date} : {})}, 30 * minutes);
    if (!Array.isArray(result.data)) throw new Error('No market feed');
    return result.data.filter(r => same(r.state, state) && same(r.commodity, commodity) &&
      /^\d{4}-\d\d-\d\d$/.test(r.date) && (!date || r.date === date) &&
      [r.min_price,r.max_price,r.modal_price].every(n => Number.isFinite(n) && n > 0) &&
      r.min_price <= r.modal_price && r.modal_price <= r.max_price).map(r => ({
        name: clean(r.market), district: clean(r.district), variety: clean(r.variety),
        min: r.min_price, max: r.max_price, modal: r.modal_price, date: r.date
      }));
  };
  const now = await getRows();
  const day = now.map(r => r.date).sort().at(-1);
  const days = new Map();
  if (day) days.set(day, now.filter(r => r.date === day));
  // Do not replace missing district prices with a different state's prices.
  // Look back for thinly traded commodities and for the chart.
  const since = day || new Date(Date.now()+19800000).toISOString().slice(0,10);
  const count = history === '1' ? 6 : day ? 0 : 3;
  for (let i = 1; i <= count; i += 3) {
    await Promise.all(Array.from({length: Math.min(3, count-i+1)}, async (_, j) => {
      const date = new Date(Date.parse(since) - (i+j)*86400000).toISOString().slice(0,10);
      const rows = await getRows(date).catch(() => []);
      if (rows.length) days.set(date, rows);
    }));
  }
  const dates = [...days.keys()].sort();
  if (!dates.length) return {available:false, commodity, state, source:'Agmarknet', rows:[]};
  const date = dates.at(-1);
  const rows = days.get(date);
  const local = rows.filter(r => same(r.district, district));
  const selected = local.length ? local : rows;
  const area = local.length ? clean(local[0].district) : state;
  return {available:true, date, state, commodity, area, source:'Agmarknet',
    modalPrice:mean(selected), min:Math.min(...selected.map(r=>r.min)), max:Math.max(...selected.map(r=>r.max)),
    mandiName:selected.length === 1 ? selected[0].name : area + ' · ' + selected.length + ' quotes',
    rows:selected, series: dates.flatMap(d => {
      const group = days.get(d).filter(r=>!local.length || same(r.district, district));
      return group.length ? [{date:d, price:mean(group)}] : [];
    })};
}

export async function weather({state, district, lat, lon}) {
  let place = district || state;
  if (!lat || !lon) {
    const geo = await data('https://geocoding-api.open-meteo.com/v1/search',
      {name: place, countryCode:'IN', count:30, language:'en'}, 24*60*minutes);
    const normalize = s => s?.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
    const match = geo.results?.find(r => normalize(r.admin1) === normalize(state)
      && (normalize(r.name) === normalize(place) || normalize(r.admin2) === normalize(place)));
    if (!match) return {available:false, reason:'Check the district and state in your farm profile.'};
    lat = match.latitude;
    lon = match.longitude;
    place = clean(match.name) + (district ? '' : ' region');
  } else {
    if (![lat,lon].every(n=>Number.isFinite(Number(n))) || Math.abs(lat)>90 || Math.abs(lon)>180)
      throw new Error('Invalid location');
    place = 'GPS ' + Number(lat).toFixed(2) + ', ' + Number(lon).toFixed(2);
  }
  const result = await data('https://api.open-meteo.com/v1/forecast', {
    latitude:lat, longitude:lon, timezone:'Asia/Kolkata', past_days:7, forecast_days:5,
    current:'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
    daily:'temperature_2m_max,precipitation_sum,relative_humidity_2m_mean,weather_code'
  }, 10 * minutes);
  const d = result.daily, c = result.current;
  if (!c?.time || !d || d.time?.length !== 12 || d.time[7] !== c.time.slice(0,10) ||
      ![c.temperature_2m,c.relative_humidity_2m,c.precipitation,c.weather_code,c.wind_speed_10m,
        ...d.precipitation_sum,...d.relative_humidity_2m_mean.slice(7),...d.weather_code.slice(7),
        ...d.temperature_2m_max.slice(7)].every(Number.isFinite)) throw new Error('Incomplete weather');
  return {available:true, place, source:'Open-Meteo', asOf:c.time, temp:c.temperature_2m,
    humidity:c.relative_humidity_2m, windSpeed:c.wind_speed_10m, code:c.weather_code,
    rainfallMm:c.precipitation, rainWeek:+d.precipitation_sum.slice(0,7).reduce((a,b)=>a+b,0).toFixed(1),
    days:d.time.slice(7).map((date,i)=>({date, temp:d.temperature_2m_max[i+7],
      rain:d.precipitation_sum[i+7], hum:d.relative_humidity_2m_mean[i+7], code:d.weather_code[i+7]}))};
}
