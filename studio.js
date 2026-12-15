(() => {
  const el = id => document.getElementById(id);
  const paths = {
    sun: 'M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z',
    moon: 'M5 1h4v2H7v5h1v1h1v1h5V8h2v4h-2v2h-3v1H5v-1H3v-2H1V5h2V3h2z',
    plant: 'M0 2h4v1h2v2h1v3h2V5h1V3h2V2h4v4h-1v2h-2v1H9v5h4v2H3v-2h4V9H3V8H1V6H0z',
    folder:'M0 2h6v1h2v1h7v1h1v9H0zM2 6v1h12V6z',
    pointer:'M1 0h2v1h2v2h2v2h2v2h2v2h2v1H9v2h2v2h1v2H9v-2H7v-2H6v-1H5v2H3v2H1z',
    spark: 'M4 0h4v4H4zM0 4h4v4H0zM8 4h4v4H8zM4 8h4v4H4zM12 8h4v4h-4zM8 12h4v4H8z',
    coin: 'M4 1h8v2h2v2h1v6h-1v2h-2v2H4v-2H2v-2H1V5h1V3h2zM5 4v1h3v1H5v1h3v1H5v1l4 4h2l-4-4h2V7h2V6H9V5h2V4z',
    alert: 'M7 1h2v2h1v2h1v2h1v2h1v2h1v2h1v2H1v-2h1v-2h1V9h1V7h1V5h1V3h1zM7 6v5h2V6zM7 12v2h2v-2z'
  };
  const icon = name => '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+paths[name]+'"/></svg>';
  document.querySelectorAll('.pixel').forEach(i => i.innerHTML = icon(i.dataset.icon));
  document.querySelectorAll('.stat-icon').forEach((i,n) => i.innerHTML = icon(['plant','alert','coin','sun'][n]));
  const fruit = {
    tomato: '<path fill="#ec4639" d="M50 24C4 6-9 90 43 94Q51 92 58 94C108 90 101 8 50 24"/> <path fill="#20804c" d="M50 18Q38 9 23 13L39 24 20 33 44 30 51 41 57 29 78 32 63 23 71 12 54 18 58 3 50 3Z"/>',
    carrot: '<path fill="#228650" d="M45 35Q14 27 25 13Q32 6 43 24Q35 1 50 1T55 24Q70 4 77 14T54 34Z"/><path fill="#fb8532" d="M50 27Q87 27 77 52L55 94Q50 104 44 94L22 50Q13 27 50 27"/><path stroke="#e26127" stroke-width="3" d="M24 49h9M33 71h10M56 81h6M69 60h5"/>',
    berry: '<path fill="#a482dc" d="M85 45C90 77 57 102 24 94C1 87-2 60 21 52C50 46 32 20 60 19Q83 17 85 45"/><path fill="#35764d" d="M58 22Q58 11 73 2L79 11 67 22 86 24 76 28 88 43 62 33 48 41 49 28 33 32Q39 17 58 22"/>',
    leaf: '<path fill="#4b9c58" d="M22 78Q-13 19 89 4Q108 105 22 86Z"/><path fill="#277144" d="M6 93L36 70 14 99Z"/><path stroke="#256942" stroke-width="3" fill="none" d="M66 30 82 13M74 22V13M74 22H83"/>',
    lemon:'<path fill="#f4c534" d="M16 72C0 41 38 11 64 19Q91 8 83 32C101 61 62 95 35 87Q9 95 16 72"/><path fill="#488952" d="M70 21Q44 24 40 2Q66 0 70 21"/>',
    pea:'<path fill="#83b852" d="M48 15C-10 9-7 97 48 94C110 96 102 7 48 15"/><path stroke="#367951" fill="none" stroke-width="6" d="M45 23Q49 0 66 5"/>'
  };
  function sprite(name) {
    const y = {tomato:57,berry:61,carrot:48,leaf:51,lemon:52,pea:53}[name];
    return `<svg class="fruit" aria-hidden="true" viewBox="0 0 100 100">${fruit[name]}
      <g transform="translate(50 ${y})"><g class="eyes" fill="#fff">
        <ellipse cx="-9" rx="9" ry="12"/><ellipse cx="9" rx="9" ry="12"/>
        <g class="pupils" fill="#151410"><ellipse cx="-9" rx="4.5" ry="6"/><ellipse cx="9" rx="4.5" ry="6"/></g>
      </g><path fill="#161510" d="M-8 15Q0 17 8 15C8 28-8 28-8 15"/></g></svg>`;
  }
  document.querySelector('.kv-art').innerHTML = sprite('tomato') + sprite('carrot') + icon('spark') + icon('spark');
  const wave = [6,11,21,12,26,39,19,29,49,30,15,33,22,12,6]
    .map((height,i) => '<i style="height:'+height+'px;animation-delay:-'+(i*137)+'ms"></i>').join('');
  for (const side of ['afterbegin','beforeend']) {
    el('voice-soundwaves').insertAdjacentHTML(side,'<span aria-hidden="true">'+wave+'</span>');
  }
  const friends = document.querySelector('.friends');
  friends.innerHTML = ['carrot','berry','tomato','lemon','leaf'].map(name =>
    '<div class="pal '+name+'">'+sprite(name)+'</div>').join('') +
    '<i class="spark">'+icon('spark')+'</i><i class="spark">'+icon('spark')+'</i>';
  document.querySelector('.profile-avatar').innerHTML = sprite('pea');
  const motionOff = matchMedia('(prefers-reduced-motion: reduce)');
  const eyes = [...friends.querySelectorAll('.pupils')];
  let queued = false;
  window.addEventListener('pointermove', e => {
    if (queued || motionOff.matches || scrollY > innerHeight || e.pointerType === 'touch' || !friends.offsetWidth) return;
    queued = true;
    requestAnimationFrame(() => {
      const boxes = eyes.map(g => g.parentElement.getBoundingClientRect());
      eyes.forEach((g,i) => {
        const b = boxes[i], dx = e.clientX-b.x-b.width/2, dy = e.clientY-b.y-b.height/2;
        const k = 4 / Math.max(75,Math.hypot(dx,dy));
        g.setAttribute('transform','translate('+dx*k+' '+dy*k+')');
      });
      queued = false;
    });
  },{passive:true});

  const tools = [
    ['flow','Crop analysis','Start with a leaf photo. Get a single report on crop health, local weather and market prices.','tomato','Analyze a crop'],
    ['disease','Disease detector','Upload a photo or describe the symptoms to check what might be affecting your plants.','leaf','Check symptoms'],
    ['weather','Weather advisor','Check the five-day forecast and find a good time to irrigate or work in the field.','lemon','Check weather'],
    ['market','Mandi prices','Compare reported prices across markets and see when each quote was recorded.','berry','Compare prices'],
    ['fertilizer','Fertilizer planner','Build a nutrient plan for your crop, soil and field size.','carrot','Plan fertilizer'],
    ['decision','Smart decisions','Bring together your crop stage, field conditions and costs to prioritize your next steps.','pea','Plan next steps']
  ];
  el('folders').innerHTML = tools.map(([key,title,desc,name,action],i) =>
    `<article class="sheet sheet-${key}" style="--i:${i}">
      <label class="tab-label" for="open-${key}">${icon('folder')} 0${i+1} · ${title.split(' ')[0]}</label>
      <div class="sheet-page">
        <div><h3>${title}</h3><p>${desc}</p>
          <button class="nav-item" id="open-${key}" data-target="${key}">${action} ↗</button></div>
        <div class="print" aria-hidden="true">${sprite(name)}${icon('spark')}${icon('spark')}</div>
      </div></article>`).join('');
  el('sidebar').querySelector('[data-scroll="tools"]').insertAdjacentHTML('afterend', tools.map(([key,title],i) =>
    `<button class="nav-item" id="nav-${key}" data-target="${key}"><small>0${i+1}</small>${title}</button>`).join(''));

  const closeMenu = () => el('sidebar-overlay').click();
  function jump(id) {
    if (!el('panel-dashboard').classList.contains('active')) switchModule('dashboard');
    closeMenu();
    el(id).scrollIntoView({behavior:motionOff.matches?'instant':'smooth'});
  }
  document.querySelectorAll('[data-scroll]').forEach(b => b.onclick = () => jump(b.dataset.scroll));
  const theme = el('switch-theme');
  function setTheme(dark) {
    document.documentElement.classList.toggle('night',dark);
    theme.innerHTML = icon(dark?'moon':'sun');
    theme.setAttribute('aria-pressed',String(dark));
  }
  setTheme(localStorage.getItem('agri-theme') === 'night');
  theme.onclick = () => {
    setTheme(!document.documentElement.classList.contains('night'));
    localStorage.setItem('agri-theme',document.documentElement.classList.contains('night')?'night':'day');
  };

  const dialog = el('finder'), input = dialog.querySelector('input'), results = el('matches');
  const pages = [['dashboard','Home'],['my-farm','My farm'],...tools,['about','About AgriAI'],['voice','Kisan Vaani']];
  let selected;
  function select(i) {
    const items = [...results.querySelectorAll('button')];
    if (!items.length) return;
    selected = (i+items.length)%items.length;
    items.forEach((b,j) => b.classList.toggle('marked',selected===j));
    items[selected].scrollIntoView({block:'nearest'});
  }
  function search() {
    results.replaceChildren();
    const term = input.value.trim().toLowerCase();
    pages.filter(([key,title]) => (key+' '+title).toLowerCase().includes(term))
      .forEach(([key,title],i) => {
        const b = document.createElement('button');
        b.innerHTML = icon('folder') + title + '<span>↵</span>';
        b.onclick = () => {
          dialog.close();
          if (key==='voice') el('btn-voice-assistant-orb').click();
          else if (key==='my-farm') jump(key);
          else switchModule(key);
        };
        b.onpointermove = () => select(i);
        results.append(b);
      });
    if (!results.childElementCount) results.textContent = 'No matching tools';
    select(0);
  }
  el('open-search').onclick = () => {
    closeMenu();
    input.value = '';
    dialog.showModal();
    search();
    input.focus();
  };
  el('mobile-search').onclick = () => el('open-search').click();
  input.oninput = search;
  dialog.onclick = e => { if (e.target===dialog) dialog.close(); };
  input.onkeydown = e => {
    if (e.key==='Enter') { e.preventDefault(); results.querySelector('.marked')?.click(); }
    if (e.key==='ArrowDown' || e.key==='ArrowUp') {
      e.preventDefault();
      select(selected+(e.key==='ArrowDown'?1:-1));
    }
  };
  document.addEventListener('keydown',e => {
    if (e.key==='Escape' && el('sidebar').classList.contains('mobile-open')) {
      closeMenu();
      el('hamburger-btn').focus();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==='k') {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else if (!document.querySelector('dialog[open],.modal-overlay:not([aria-hidden="true"])')) el('open-search').click();
    }
  });
})();
