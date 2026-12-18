/* ================= утиліти ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : NaN; };
const fmt = (n, d = 1) => isFinite(n) ? (Math.round(n * 10 ** d) / 10 ** d).toLocaleString('uk-UA') : '—';
const norm = s => String(s || '').toLowerCase().replace(/[\s\-_.,/()]+/g, '');
const ICON = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  cam: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  sync: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>',
  load: '<svg viewBox="0 0 24 24"><path d="M12 20V9m0 0-4 4m4-4 4 4M5 4h14"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z"/><path d="M5 16a4 4 0 0 1 4-4h10"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'
};
const PH = {
  inv: '<svg viewBox="0 0 64 64" fill="none" stroke="var(--lime-t)" stroke-width="2.4" stroke-linejoin="round"><rect x="14" y="6" width="36" height="52" rx="6"/><rect x="22" y="15" width="20" height="13" rx="3"/><path d="M22 40h20M22 47h12"/><path d="M20 58v3M44 58v3"/></svg>',
  bat: '<svg viewBox="0 0 64 64" fill="none" stroke="var(--lime-t)" stroke-width="2.4" stroke-linejoin="round"><rect x="8" y="16" width="48" height="36" rx="6"/><path d="M18 16v-5h8v5M38 16v-5h8v5"/><path d="M16 34h4M44 34h4M46 32v4"/><path d="M28 28l-4 8h8l-4 8" stroke="var(--sun)"/></svg>',
  pv: '<svg viewBox="0 0 64 64" fill="none" stroke="var(--lime-t)" stroke-width="2.2" stroke-linejoin="round"><path d="M14 10h42l-6 36H8z"/><path d="M26 10l-4 36M38 10l-4 36M12 22h42M10 34h42"/><path d="M28 46v10M20 56h16"/></svg>'
};
const TYPE_NAME = { inv: 'Інвертори', bat: 'Акумулятори', pv: 'Панелі' };

/* ================= сховище ================= */
const KEY = 'eks-sun-v1';
const blank = () => ({ models: {}, hidden: [], notes: {}, codeNotes: {}, fav: [], compare: [], recent: [], theme: 'dark', quiz: {}, calcs: [], compat: [], lastSet: 'deye-hybrid', lastBrand: 'deye', recipes: {}, open: {}, dept: 'sun', wBrand: 'samsung', clients: [], price: null, rems: [], firm: {} });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) {}
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Не вдалося зберегти: замало місця'); } }, 250); };

/* фото: IndexedDB з запасним варіантом у пам'яті */
const photos = new Map();
let idb = null;
const idbOpen = () => new Promise(res => {
  try {
    const r = indexedDB.open('eks-sun', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => res(r.result); r.onerror = () => res(null);
  } catch (e) { res(null); }
});
const idbAll = () => new Promise(res => {
  if (!idb) return res();
  try {
    const tx = idb.transaction('photos'), st = tx.objectStore('photos'), rq = st.openCursor();
    rq.onsuccess = () => { const c = rq.result; if (c) { photos.set(c.key, c.value); c.continue(); } else res(); };
    rq.onerror = () => res();
  } catch (e) { res(); }
});
const idbPut = (k, v) => { photos.set(k, v); try { if (idb) idb.transaction('photos', 'readwrite').objectStore('photos').put(v, k); } catch (e) {} };
const idbDel = k => { photos.delete(k); try { if (idb) idb.transaction('photos', 'readwrite').objectStore('photos').delete(k); } catch (e) {} };

/* ================= модель даних ================= */
const brandName = b => (DOCS[b] && DOCS[b].name) || (S.brands && S.brands[b]) || b;
const seriesOf = id => SERIES.find(s => s.id === id) || (S.series || []).find(s => s.id === id);
function allModels() {
  const map = new Map();
  for (const m of BASE_MODELS) if (!S.hidden.includes(m.id)) map.set(m.id, m);
  for (const [id, m] of Object.entries(S.models)) if (!S.hidden.includes(id)) map.set(id, Object.assign({}, m, { user: true }));
  return [...map.values()];
}
const getModel = id => String(id).startsWith('w:') ? wPhotoModel(id) : allModels().find(m => m.id === id);
const allCompat = () => [...BASE_COMPAT, ...S.compat];

const F = {
  inv: [
    ['phase', 'Фазність', '', 'phase', null, 1], ['bat', 'Тип АКБ', '', 'text', null, 1], ['hybrid', 'Тип інвертора', '', 'text'],
    ['acKw', 'Номінальна потужність AC', 'кВт', 'num', 'hi', 1], ['peak', 'Пікова потужність', '', 'text'],
    ['pvKw', 'Макс. потужність PV', 'кВт', 'num', 'hi', 1], ['vmax', 'Макс. напруга PV', 'В', 'num', 'hi', 1],
    ['mpptMin', 'Вікно MPPT від', 'В', 'num', 'lo'], ['mpptMax', 'Вікно MPPT до', 'В', 'num', 'hi'], ['vstart', 'Стартова напруга', 'В', 'num', 'lo'],
    ['mppt', 'Кількість MPPT', '', 'num', 'hi', 1], ['strings', 'Стрінгів на MPPT', '', 'text'], ['impp', 'Макс. струм на MPPT', 'А', 'text'],
    ['batV', 'Напруга АКБ', 'В', 'text', null, 1], ['batA', 'Струм заряду / розряду АКБ', 'А', 'num', 'hi', 1], ['bms', 'Зв\'язок з BMS', '', 'text', null, 1],
    ['parallel', 'Паралель, до', 'шт.', 'num', 'hi', 1], ['gen', 'Вхід генератора', '', 'bool'], ['smart', 'Smart Load', '', 'bool'],
    ['ct', 'Обмеження експорту / CT', '', 'bool', null, 1], ['ups', 'Перемикання на резерв', '', 'text'], ['ip', 'Захист корпусу', '', 'text'],
    ['temp', 'Робоча температура', '°C', 'text'], ['bypassA', 'Струм байпасу (мережа → навантаження)', 'А', 'num', 'hi'],
    ['eff', 'Макс. ККД', '%', 'num', 'hi'], ['kg', 'Вага', 'кг', 'num', 'lo'], ['warr', 'Гарантія', 'р.', 'num', 'hi']
  ],
  bat: [
    ['chem', 'Хімія', '', 'text'], ['vnom', 'Номінальна напруга', 'В', 'num', null, 1], ['vrange', 'Робоча напруга', 'В', 'text'],
    ['ah', 'Ємність', 'А·год', 'num', 'hi'], ['kwh', 'Енергія', 'кВт·год', 'num', 'hi', 1], ['usable', 'Корисна енергія', 'кВт·год', 'num', 'hi', 1],
    ['dod', 'Глибина розряду (DoD)', '%', 'num', 'hi'], ['aRec', 'Струм рекомендований', 'А', 'num', 'hi', 1], ['aMax', 'Струм максимальний', 'А', 'num', 'hi', 1],
    ['aPeak', 'Струм піковий', 'А', 'text'], ['comm', 'Зв\'язок', '', 'text', null, 1], ['par', 'Паралель, до', 'шт.', 'num', 'hi'],
    ['mount', 'Монтаж', '', 'text'], ['tCharge', 'Температура заряду', '°C', 'text', null, 1], ['ip', 'Захист корпусу', '', 'text'],
    ['cycles', 'Циклів', '', 'num', 'hi'], ['warr', 'Гарантія', 'р.', 'num', 'hi'], ['kg', 'Вага', 'кг', 'num', 'lo']
  ],
  pv: [
    ['pmax', 'Потужність Pmax', 'Вт', 'num', 'hi', 1], ['voc', 'Voc', 'В', 'num', null, 1], ['vmp', 'Vmp', 'В', 'num'], ['isc', 'Isc', 'А', 'num', null, 1], ['imp', 'Imp', 'А', 'num'],
    ['eff', 'ККД', '%', 'num', 'hi', 1], ['kVoc', 'Коеф. Voc', '%/°C', 'num', 'hi', 1], ['kPmax', 'Коеф. Pmax', '%/°C', 'num', 'hi', 1], ['noct', 'NOCT', '°C', 'num', 'lo'],
    ['cell', 'Технологія комірки', '', 'text'], ['bifacial', 'Двостороння', '', 'bool'], ['size', 'Розміри', 'мм', 'text'], ['kg', 'Вага', 'кг', 'num', 'lo'],
    ['vsys', 'Макс. напруга системи', 'В', 'num'], ['fuse', 'Макс. запобіжник', 'А', 'num'], ['warrP', 'Гарантія на виріб', 'р.', 'num', 'hi'], ['warrW', 'Гарантія на потужність', '', 'text']
  ]
};
const val = (m, k) => (k === 'phase' || k === 'bat' || k === 'hybrid') ? m[k] : (m.f || {})[k];
function show(m, def) {
  const [k, , u, kind] = def; const v = val(m, k);
  if (v === undefined || v === null || v === '') return '';
  if (kind === 'bool') return v ? 'Так' : 'Ні';
  if (kind === 'phase') return v === 3 ? 'Трифазний' : 'Однофазний';
  if (kind === 'num') return fmt(v, 2) + (u ? ' ' + u : '');
  return String(v) + (u && /^[\d.,–\-+…\s/]+$/.test(String(v)) ? ' ' + u : '');
}
function kpis(m) {
  const f = m.f || {}; const out = [];
  if (m.type === 'inv') { if (f.acKw) out.push(fmt(f.acKw) + ' кВт'); out.push(m.phase === 3 ? '3Ф' : '1Ф'); out.push(m.bat); if (f.mppt) out.push(f.mppt + ' MPPT'); }
  if (m.type === 'bat') { if (f.kwh) out.push(fmt(f.kwh, 2) + ' кВт·год'); if (f.vnom) out.push(f.vnom + ' В'); if (f.aRec) out.push(f.aRec + ' А'); }
  if (m.type === 'pv') { if (f.pmax) out.push(f.pmax + ' Вт'); if (f.voc) out.push('Voc ' + f.voc); if (f.eff) out.push(f.eff + ' %'); }
  return out;
}
/* фото товару: своє → фото з сайту/даташиту виробника (img/p, PHOTO) → стара вирізка з PDF → іконка */
const photoOf = m => m ? (PHOTO[m.id] || (m.series && PHOTO['S:' + m.series]) || (m._w && PHOTO['w:' + m.sid]) || null) : null;
const docSrc = m => { const p = photoOf(m); return p ? p.f : IMG_OF[m.id] != null ? IMGS[IMG_OF[m.id]] : ''; };
const thumb = m => photos.has(m.id) ? `<img alt="" src="${photos.get(m.id)}">` : docSrc(m) ? `<img alt="" class="doc" loading="lazy" decoding="async" src="${docSrc(m)}">` : PH[m.type];

/* ================= тост, шторки ================= */
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200); }
const stack = [];
function openSheet(title, html, opts = {}) {
  const sh = document.createElement('section');
  sh.className = 'sheet' + (opts.full ? ' full' : '');
  sh.innerHTML = `<div class="grab"></div><div class="sh-head"><h2>${esc(title)}</h2>${opts.head || ''}<button class="icon-btn" data-close aria-label="Закрити">${ICON.close}</button></div><div class="sh-body">${html}</div>`;
  document.body.appendChild(sh);
  stack.push(sh);
  $('#scrim').classList.add('on');
  requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('on')));
  sh.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });
  let y0 = null;
  const grab = $('.grab', sh), headEl = $('.sh-head', sh);
  const start = e => { y0 = e.touches[0].clientY; };
  const move = e => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = `translateY(${dy}px)`; };
  const end = e => { if (y0 === null) return; const dy = (e.changedTouches[0].clientY - y0); y0 = null; sh.style.transform = ''; if (dy > 110) closeSheet(); };
  [grab, headEl].forEach(el => { el.addEventListener('touchstart', start, { passive: true }); el.addEventListener('touchmove', move, { passive: true }); el.addEventListener('touchend', end); });
  if (opts.onClose) sh._onClose = opts.onClose;
  return sh;
}
function closeSheet() {
  const sh = stack.pop(); if (!sh) return;
  sh.classList.remove('on');
  if (sh._onClose) sh._onClose();
  setTimeout(() => sh.remove(), 450);
  if (!stack.length) $('#scrim').classList.remove('on');
}
const top = () => stack[stack.length - 1];
function confirmBox(text, yes, cb) {
  const sh = openSheet('Підтвердження', `<p style="margin:4px 0 16px">${esc(text)}</p><div class="row2"><button class="btn" data-close>Скасувати</button><button class="btn lime" id="cfYes">${esc(yes)}</button></div>`);
  $('#cfYes', sh).onclick = () => { closeSheet(); cb(); };
}

/* ================= навігація ================= */
const VIEWS = ['home', 'gear', 'calc', 'cli', 'ref'], NAVV = ['home', 'gear', 'calc', 'cli'];
let cur = 'home';
function go(v, push = true) {
  if (!VIEWS.includes(v)) v = 'home';
  cur = v;
  $$('.view').forEach(el => el.classList.toggle('on', el.id === 'v-' + v));
  $$('nav.bottom button').forEach(b => b.classList.toggle('on', b.dataset.v === v || (v === 'ref' && b.dataset.v === 'home')));
  placeInd();
  if (push) { try { history.replaceState(null, '', '#' + v); } catch (e) { location.hash = v; } }
  render[v] && render[v]();
  window.scrollTo({ top: 0 });
  $('#cmpbar').classList.toggle('show', v === 'gear' && S.dept === 'sun' && S.compare.length > 0);
  $('#fab').classList.toggle('hidden', !(v === 'cli' || (v === 'gear' && S.dept === 'sun')));
  $('#fab').setAttribute('aria-label', v === 'cli' ? 'Додати' : 'Додати позицію');
}
function placeInd() {
  const nav = $('nav.bottom .in'); if (!nav) return;
  const i = Math.max(0, NAVV.indexOf(cur)), w = nav.clientWidth / 4, ind = $('nav.bottom .ind');
  ind.style.transform = `translateX(${i * w + (w - 34) / 2}px)`;
}
addEventListener('resize', placeInd);

/* ================= пошук ================= */
function codeKey(c) { return String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
/* 3 — точний збіг, 2 — той самий номер (F030 = F30, E000 = E00, «30» = F30), 1 — початок назви */
function codeScore(c, q) {
  const k = codeKey(q); if (!k) return 0;
  const ck = codeKey(c.c);
  if (ck === k) return 3;
  const a = k.match(/^([A-Z]*)(\d+)$/), b = ck.match(/^([A-Z]*)(\d+)$/);
  if (a && b && (!a[1] || a[1] === b[1]) && +a[2] === +b[2]) return 2;
  /* коди, що блимають по черзі («C1 21» у Samsung): збіг будь-якої частини */
  if (a && /\s/.test(c.c) && c.c.split(/\s+/).some(p => codeKey(p) === k)) return 2;
  if (k.length >= 2 && ck.startsWith(k)) return 1;
  return 0;
}
function findCodes(setId, q) {
  const set = CODE_SETS[setId]; if (!set) return [];
  return set.list.map(c => [codeScore(c, q), c]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
const CODE_BRANDS = [['deye', 'Deye'], ['fox', 'FoxESS'], ['lux', 'LuxPower'], ['huawei', 'Huawei'], ['solis', 'Solis']];
const brandSets = b => Object.keys(CODE_SETS).filter(id => CODE_SETS[id].brand === b);
/* пошук по всіх наборах бренду (або всіх брендів, якщо brand не задано) → [{ sid, list }] */
function findBrandCodes(brand, q) {
  const ids = brand ? brandSets(brand) : Object.keys(CODE_SETS).filter(id => (CODE_SETS[id].dept || 'sun') === 'sun');
  return ids.map(sid => ({ sid, list: findCodes(sid, q) })).filter(g => g.list.length);
}
function globalSearch(q) {
  const n = norm(q); if (n.length < 2) return null;
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = s => { const t = String(s).toLowerCase(); return words.every(w => t.includes(w)) || norm(s).includes(n); };
  const res = { gloss: findGloss(q).slice(0, 4), models: [], codes: [], params: [], ref: [] };
  for (const m of allModels()) if (hit(m.model + ' ' + brandName(m.brand) + ' ' + (m.f && m.f.acKw ? m.f.acKw + 'kw ' + m.f.acKw + 'квт' : ''))) res.models.push(m);
  for (const [sid, set] of Object.entries(CODE_SETS)) if (!set.dept) for (const c of set.list) {
    const sc = codeKey(q).length >= 2 ? codeScore(c, q) : 0;
    if (sc >= 2 || hit(c.c + ' ' + c.ua + ' ' + c.en) || hit(set.name.split(' ')[0] + ' ' + c.c)) res.codes.push({ sid, c, sc });
  }
  res.codes.sort((a, b) => b.sc - a.sc);
  for (const [sid, st] of Object.entries(SETTINGS)) for (const g of st.groups) for (const p of g.items) if (hit(p.p + ' ' + p.ua)) res.params.push({ sid, p });
  for (const r of REF) if (hit(refText(r))) res.ref.push(r);
  res.models = res.models.slice(0, 8); res.codes = res.codes.slice(0, 8); res.params = res.params.slice(0, 6); res.ref = res.ref.slice(0, 8);
  return res;
}

/* ================= рендер: головна ================= */
const render = {};
render.home = () => {
  const v = $('#v-home');
  const yr = REGION.monthly.reduce((a, b) => a + b, 0), mx = Math.max(...REGION.monthly);
  const favM = S.fav.filter(f => f.startsWith('m:')).map(f => getModel(f.slice(2))).filter(Boolean);
  const favR = S.fav.filter(f => f.startsWith('r:')).map(f => REF.find(r => r.id === f.slice(2))).filter(Boolean);
  const rec = S.recent.map(id => getModel(id)).filter(Boolean).slice(0, 4);
  v.innerHTML = `
    <div class="hero-home">
      <svg class="big-sun" viewBox="0 0 200 200">${sunSVG()}</svg>
      <h2>Що зламалось сьогодні?</h2>
      <p>Код з екрана — і одразу причина, що перевірити і як скинути.</p>
      <div class="err-box">
        <div class="chips" id="setChips">${CODE_BRANDS.map(([id, n]) => `<button class="chip ${S.lastBrand === id ? 'on' : ''}" data-brand="${id}">${n}</button>`).join('')}</div>
        <div class="err-in"><input id="errQ" type="text" inputmode="text" autocomplete="off" placeholder="F35" aria-label="Код помилки"><button class="btn lime" id="errAll">Усі коди</button></div>
        <div class="res" id="errRes"></div>
      </div>
    </div>
    <button class="refhero" data-goref><span class="ci">${ICON.book}</span><span><b>Довідник</b><small>Шпаргалка: таблиці, схеми, формули, гайди по додатках, тренування</small></span><span class="arr">→</span></button>
    ${remHomeHTML()}
    <div class="sec"><h3>Швидкий доступ</h3></div>
    <div class="qgrid">${QUICK.map(([k, t, ico]) => `<button class="ctile qtile" data-quick="${k}"><span class="ci">${ico}</span><b>${t}</b></button>`).join('')}</div>
    <div class="sec"><h3>Пошук по всьому</h3></div>
    <div class="search">${ICON.search}<input id="gq" type="search" placeholder="Модель, код, параметр, тема…" aria-label="Пошук"></div>
    <div id="gres"></div>
    ${favM.length || favR.length ? `<div class="sec"><h3>Обране</h3></div><div class="mlist">${favM.map(mCard).join('')}${favR.map(r => `<button class="res-item" data-ref="${r.id}"><span style="font-size:18px">${(REF_CATS.find(c => c.id === r.cat) || {}).ico || '•'}</span><span><b>${esc(r.t)}</b><small>${esc(r.src)}</small></span></button>`).join('')}</div>` : ''}
    ${rec.length ? `<div class="sec"><h3>Нещодавні</h3></div><div class="mlist">${rec.map(mCard).join('')}</div>` : ''}
    <div class="sec"><h3>Сонце: ${esc(REGION.name)}</h3><span class="badge">≈ ${fmt(yr, 0)} кВт·год / кВт·рік</span></div>
    <div class="card">
      <div class="yield">${REGION.monthly.map((x, i) => `<i title="${MONTHS[i]}: ${x} кВт·год" style="height:${(x / mx * 100).toFixed(1)}%;animation-delay:${i * 40}ms"></i>`).join('')}</div>
      <div class="yield-l">${MONTHS.map(m => `<span>${m[0]}</span>`).join('')}</div>
      <p class="mute" style="font-size:13px;margin:10px 0 0">Генерація 1 кВт панелей на місяць, кут 35°, південь. ${esc(REGION.note)}</p>
    </div>`;
  const q = $('#errQ', v);
  const groupsHTML = gs => { const n = gs.reduce((a, g) => a + g.list.length, 0), many = gs.length > 1;
    return gs.map(g => `${many ? `<h4 class="cgh">${esc(CODE_SETS[g.sid].name)}</h4>` : ''}${g.list.slice(0, 12).map(c => codeAcc(g.sid, c, n <= 3)).join('')}`).join(''); };
  const runErr = () => {
    const box = $('#errRes', v), val = q.value.trim();
    if (!val) { box.innerHTML = ''; return; }
    const bn = (CODE_BRANDS.find(b => b[0] === S.lastBrand) || CODE_BRANDS[0])[1];
    const gs = findBrandCodes(S.lastBrand, val);
    if (gs.length) { box.innerHTML = groupsHTML(gs); return; }
    const other = findBrandCodes(null, val);
    box.innerHTML = other.length
      ? `<div class="warnbox" style="font-size:13.5px;margin-bottom:8px">У ${esc(bn)} коду «${esc(val)}» немає. Знайдено в інших брендах:</div>${groupsHTML(other)}`
      : `<div class="empty">Код «${esc(val)}» не знайдено в жодному бренді.<br>Перевірте букву (F, W, E) і цифри або спробуйте загальний пошук нижче.</div>`;
  };
  q.addEventListener('input', runErr);
  $('#setChips', v).addEventListener('click', e => { const b = e.target.closest('[data-brand]'); if (!b) return; S.lastBrand = b.dataset.brand; save(); $$('#setChips .chip', v).forEach(c => c.classList.toggle('on', c === b)); runErr(); });
  $('#errAll', v).onclick = () => openBrandCodes(S.lastBrand);
  $('.qgrid', v).onclick = e => { const b = e.target.closest('[data-quick]'); if (b) QUICK_GO[b.dataset.quick](); };
  $('[data-goref]', v).onclick = () => go('ref');
  const gq = $('#gq', v);
  gq.addEventListener('input', () => renderSearch(gq.value));
};
function renderSearch(q) {
  const r = globalSearch(q), box = $('#gres');
  if (!r) { box.innerHTML = ''; return; }
  const total = r.gloss.length + r.models.length + r.codes.length + r.params.length + r.ref.length;
  if (!total) { box.innerHTML = `<div class="empty">Нічого не знайдено</div>`; return; }
  box.innerHTML = `<div class="stagger">
    ${r.gloss.length ? `<div class="res-group"><h4>Що це означає</h4>${r.gloss.map(x => `<button class="res-item" data-gloss="${esc(x.t)}"><span class="badge lime">?</span><span><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span></button>`).join('')}</div>` : ''}
    ${r.codes.length ? `<div class="res-group"><h4>Коди помилок</h4>${r.codes.map(({ sid, c }) => `<button class="res-item" data-code="${sid}|${esc(c.c)}"><span class="badge ${c.t === 'A' ? 'red' : 'warn'}">${esc(c.c)}</span><span><b>${esc(c.ua)}</b><small>${esc(CODE_SETS[sid].name)}</small></span></button>`).join('')}</div>` : ''}
    ${r.models.length ? `<div class="res-group"><h4>Моделі</h4><div class="mlist">${r.models.map(mCard).join('')}</div></div>` : ''}
    ${r.params.length ? `<div class="res-group"><h4>Параметри налаштувань</h4>${r.params.map(({ sid, p }) => `<button class="res-item" data-param="${sid}|${esc(p.p)}"><span class="badge">${esc(p.p)}</span><span><b>${esc(p.ua)}</b><small>${esc(p.path)}</small></span></button>`).join('')}</div>` : ''}
    ${r.ref.length ? `<div class="res-group"><h4>Довідник</h4>${r.ref.map(x => `<button class="res-item" data-ref="${x.id}"><span style="font-size:18px">${(REF_CATS.find(c => c.id === x.cat) || {}).ico || '•'}</span><span><b>${esc(x.t)}</b><small>${esc(x.src)}</small></span></button>`).join('')}</div>` : ''}
  </div>`;
  stagger(box);
}
function stagger(root) { $$('.stagger', root).forEach(s => [...s.children].forEach((c, i) => c.style.animationDelay = (i * 35) + 'ms')); }

/* картки кодів */
function codeAcc(sid, c, open) {
  const key = sid + ':' + c.c, note = S.codeNotes[key] || '';
  return `<div class="acc ${open ? 'open' : ''}" data-ck="${esc(key)}">
    <button data-acc><span class="code ${c.t}">${esc(c.c)}</span><span class="tt">${esc(c.ua)}<small>${esc(c.en)} · ${c.t === 'A' ? 'аварія, зупинка' : 'попередження'}</small></span>${ICON.chev}</button>
    <div class="ab"><div><div class="ai">
      ${c.danger ? `<div class="warnbox">⚠️ ${esc(c.danger)}</div>` : ''}
      ${c.note ? `<div class="mute" style="font-size:13px;margin-bottom:6px">ℹ️ ${esc(c.note)}</div>` : ''}
      <h4>Можливі причини</h4><ul>${c.why.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h4>Що перевірити / зробити</h4><ol>${c.fix.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <h4>Мій досвід</h4><textarea data-cnote="${esc(key)}" placeholder="Що реально допомогло на об'єкті…" style="min-height:70px">${esc(note)}</textarea>
    </div></div></div></div>`;
}
function openCodes(sid, focus) {
  const set = CODE_SETS[sid];
  const sh = openSheet(set.name, `
    <div class="search" style="margin-bottom:12px">${ICON.search}<input type="search" placeholder="Код або слово: F58, BMS, мережа…" data-cq></div>
    <div data-clist>${set.list.map(c => codeAcc(sid, c, focus === c.c)).join('')}</div>${srcDet(set.src, !set.v)}`, { full: true });
  $('[data-cq]', sh).addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase(), k = codeKey(q);
    $$('.acc', sh).forEach(a => { const c = set.list.find(x => sid + ':' + x.c === a.dataset.ck); const ok = !q || codeKey(c.c).includes(k) && k || (c.ua + ' ' + c.en + ' ' + c.why.join(' ')).toLowerCase().includes(q); a.classList.toggle('hidden', !ok); });
  });
  if (focus) setTimeout(() => { const el = $(`.acc.open`, sh); el && el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 450);
}
/* вибір набору кодів: один набір у бренду — відкриваємо одразу */
const setItem = sid => `<button class="res-item" data-code="${sid}|"><span class="badge">${CODE_SETS[sid].list.length}</span><span><b>${esc(CODE_SETS[sid].name)}</b><small>${esc(CODE_SETS[sid].src.split('.')[0])}</small></span></button>`;
function openBrandCodes(brand) {
  const ids = brandSets(brand);
  if (ids.length === 1) return openCodes(ids[0]);
  openSheet('Коди помилок — ' + (CODE_BRANDS.find(b => b[0] === brand) || ['', ''])[1], `<p class="mute" style="margin-top:0;font-size:13.5px">Оберіть тип інвертора — у різних серій той самий код може означати різне.</p>${ids.map(setItem).join('')}`);
}
function openAllCodes() {
  openSheet('Усі коди помилок', CODE_BRANDS.map(([b, n]) => `<div class="res-group"><h4>${n}</h4>${brandSets(b).map(setItem).join('')}</div>`).join(''), { full: true });
}
function openSettingsPick() {
  const ids = Object.keys(SETTINGS);
  if (ids.length === 1) return openSheet(SETTINGS[ids[0]].name, settingsHTML(ids[0]), { full: true });
  const sh = openSheet('Налаштування інвертора', ids.map(id => `<button class="res-item" data-setpick="${id}"><span><b>${esc(SETTINGS[id].name)}</b></span></button>`).join(''));
  sh.onclick = e => { const b = e.target.closest('[data-setpick]'); if (b) openSheet(SETTINGS[b.dataset.setpick].name, settingsHTML(b.dataset.setpick), { full: true }); };
}
function openCompatPick() {
  const invs = [...SERIES, ...(S.series || [])].filter(s => allCompat().some(c => c.inv === s.id));
  const st = { off: ['Офіційно', 'ok'], exp: ['За досвідом', 'warn'], no: ['Не працює', 'red'] };
  const sh = openSheet('Сумісність АКБ', `<div class="field"><label>Інвертор (серія)</label><select data-cpi>${invs.map(s => `<option value="${esc(s.id)}">${esc(brandName(s.brand) + ' ' + s.name)}</option>`).join('')}</select></div><div data-cpl></div>
    <div class="note" style="font-size:13.5px;margin-top:10px">Список офіційної сумісності виробник оновлює — перед купівлею звіряйте з актуальним PDF на сайті бренду.</div>`);
  const draw = () => { const sid = $('[data-cpi]', sh).value;
    $('[data-cpl]', sh).innerHTML = allCompat().filter(c => c.inv === sid).map(c => { const b = getModel(c.bat) || { model: c.bat, brand: '' }; return `<div class="res-item" style="cursor:default"><span class="badge ${st[c.st][1]}">${st[c.st][0]}</span><span><b>${esc(brandName(b.brand) + ' ' + b.model)}</b><small>${esc(c.link || '')}${c.note ? ' · ' + esc(c.note) : ''}</small></span></div>`; }).join(''); };
  $('[data-cpi]', sh).onchange = draw; draw();
}
const QI = p => `<svg viewBox="0 0 24 24">${p}</svg>`;
const QUICK = [
  ['codes', 'Усі коди помилок', QI('<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/>')],
  ['set', 'Налаштування інвертора', QI('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>')],
  ['compat', 'Сумісність АКБ', QI('<rect x="3" y="7" width="14" height="12" rx="2"/><path d="M20 11v4M7 13h6"/>')],
  ['str', 'Стрінги', QI('<rect x="2" y="8" width="5" height="8" rx="1"/><rect x="9.5" y="8" width="5" height="8" rx="1"/><rect x="17" y="8" width="5" height="8" rx="1"/>')],
  ['brk', 'Автомат і кабель', QI('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 7v5M10 12h4"/>')],
  ['docs', 'Мануали і даташити', QI('<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>')],
  ['gloss', 'Словник термінів', QI('<path d="M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h12"/><path d="M9 8h6M9 12h4"/>')]
];
const QUICK_GO = { codes: openAllCodes, set: openSettingsPick, compat: openCompatPick, str: () => CALC.str(), brk: () => CALC.brk(), docs: () => openDocs(), gloss: () => openGloss() };

/* ================= обладнання ================= */
let gType = 'inv', gBrand = 'all', gPhase = 'all', gBat = 'all', gKind = 'all', gQ = '', gMore = false;
const KIND_ORD = { 'Гібрид': 0, 'Автономний': 1, 'Інвертор-зарядний': 1, 'Мережевий': 2 };
const BRAND_ORD = b => b === 'deye' ? 0 : 1;
function mCard(m) {
  const sel = S.compare.includes(m.id);
  return `<div class="mcard ${sel ? 'sel' : ''}" data-m="${esc(m.id)}" role="button" tabindex="0">
    <div class="thumb">${thumb(m)}</div>
    <div><div class="nm">${esc(m.model)}</div><div class="sub">${esc(brandName(m.brand))}${m.status && m.status !== 'Продається' ? ' · ' + esc(m.status) : ''}</div>
      <div class="kpis">${kpis(m).map(k => `<span class="badge">${esc(k)}</span>`).join('')}${m.v ? '' : '<span class="badge warn">звірити</span>'}${m.user ? '<span class="badge lime">моя</span>' : ''}</div></div>
    <button class="cmp-tog" data-cmp="${esc(m.id)}" aria-label="До порівняння">${ICON.check}</button></div>`;
}
render.gear = () => {
  const v = $('#v-gear');
  const list0 = allModels().filter(m => m.type === gType);
  const brands = [...new Set(list0.map(m => m.brand))].sort((a, b) => BRAND_ORD(a) - BRAND_ORD(b) || brandName(a).localeCompare(brandName(b)));
  if (gBrand !== 'all' && !brands.includes(gBrand)) gBrand = 'all';
  const ch = (attr, cur, opts) => opts.map(([k, n]) => `<button class="chip ${cur === k ? 'on' : ''}" data-${attr}="${k}">${n}</button>`).join('');
  v.innerHTML = `<h1 class="h-title">Обладнання</h1>
    <div class="seg" id="gSeg"><span class="pill"></span>${['inv', 'bat', 'pv'].map(t => `<button data-t="${t}" class="${t === gType ? 'on' : ''}">${TYPE_NAME[t]}</button>`).join('')}</div>
    <div class="search" style="margin-bottom:10px">${ICON.search}<input id="gfq" type="search" placeholder="Назва моделі або потужність, напр. 12K" value="${esc(gQ)}" aria-label="Пошук моделі"></div>
    <div class="chips wrap">${ch('b', gBrand, [['all', 'Усі бренди'], ...brands.map(b => [b, esc(brandName(b))])])}</div>
    ${gType === 'inv' ? (() => { const n = [gKind, gPhase, gBat].filter(x => x !== 'all').length; return `<button class="morebtn ${n ? 'act' : ''}" data-more>${gMore ? '▴' : '▾'} Фільтри: тип, фази, АКБ${n ? ` <span class="badge lime">${n}</span>` : ''}</button>
    ${gMore ? `<div class="fbox"><div class="flab">Тип інвертора</div><div class="chips wrap">${ch('k', gKind, [['all', 'Усі'], ['Гібрид', 'Гібридні'], ['Мережевий', 'Мережеві'], ['Автономний', 'Автономні']])}</div>
    <div class="flab">Фази</div><div class="chips wrap">${ch('ph', gPhase, [['all', 'Усі'], ['1', '1 фаза'], ['3', '3 фази']])}</div>
    <div class="flab">Акумулятор</div><div class="chips wrap">${ch('bt', gBat, [['all', 'Усі'], ['LV', 'LV 48 В'], ['HV', 'HV (високовольтні)']])}</div>
    ${n ? '<button class="btn block" data-freset>Скинути фільтри</button>' : ''}</div>` : ''}`; })() : ''}
    <div id="glist"></div>`;
  const draw = () => {
    const q = gQ.trim().toLowerCase().replace(/\s+/g, ''), qn = q.replace(/[^a-zа-яіїє0-9.,]/g, '').replace(',', '.');
    const list = list0.filter(m => (gBrand === 'all' || m.brand === gBrand)
      && (gType !== 'inv' || ((gPhase === 'all' || String(m.phase) === gPhase) && (gBat === 'all' || m.bat === gBat) && (gKind === 'all' || m.hybrid === gKind || (gKind === 'Автономний' && m.hybrid === 'Інвертор-зарядний'))))
      && (!q || (m.model + brandName(m.brand)).toLowerCase().replace(/\s+/g, '').includes(q) || (/^\d+([.,]\d+)?k?(вт|w)?$/.test(qn) && String(m.f.acKw || m.f.kwh || '') === String(parseFloat(qn)))));
    list.sort((a, b) => (KIND_ORD[a.hybrid] ?? 3) - (KIND_ORD[b.hybrid] ?? 3) || BRAND_ORD(a.brand) - BRAND_ORD(b.brand) || brandName(a.brand).localeCompare(brandName(b.brand)) || ((a.f.acKw || a.f.kwh || a.f.pmax || 0) - (b.f.acKw || b.f.kwh || b.f.pmax || 0)));
    $('#glist', v).innerHTML = `<p class="mute" style="font-size:13px;margin:4px 2px 10px">${list.length} ${plural(list.length, 'модель', 'моделі', 'моделей')}${list.length > 1 ? ' · кружечок праворуч — додати до порівняння' : ''}</p>
      <div class="mlist mgrid stagger">${list.map(mCard).join('') || '<div class="empty">Нічого не знайдено.<br>Спробуйте зняти фільтри або змінити запит.</div>'}</div>`;
    stagger(v);
  };
  draw(); segPill($('#gSeg', v));
  $('#gfq', v).addEventListener('input', e => { gQ = e.target.value; draw(); });
  $('#gSeg', v).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; gType = b.dataset.t; gBrand = 'all'; render.gear(); };
  const bind = (attr, set) => v.querySelectorAll(`[data-${attr}]`).forEach(b => b.onclick = () => { set(b.dataset[attr]); render.gear(); });
  const mb = $('[data-more]', v); if (mb) mb.onclick = () => { gMore = !gMore; render.gear(); };
  const fr = $('[data-freset]', v); if (fr) fr.onclick = () => { gKind = gPhase = gBat = 'all'; render.gear(); };
  bind('b', x => gBrand = x); bind('k', x => gKind = x); bind('ph', x => gPhase = x); bind('bt', x => gBat = x);
  updCmpBar();
};const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); };
function segPill(seg) {
  const on = $('button.on', seg), pill = $('.pill', seg); if (!on) return;
  requestAnimationFrame(() => { pill.style.width = on.offsetWidth + 'px'; pill.style.transform = `translateX(${on.offsetLeft - 4}px)`; });
}
function toggleCompare(id) {
  const m = getModel(id); if (!m) return;
  const i = S.compare.indexOf(id);
  if (i >= 0) S.compare.splice(i, 1);
  else {
    const other = S.compare.map(getModel).filter(Boolean);
    if (other.length && other[0].type !== m.type) { S.compare = []; toast('Порівнюються моделі одного типу — список очищено'); }
    if (S.compare.length >= 4) { toast('Максимум 4 моделі'); return; }
    S.compare.push(id);
  }
  save();
  $$(`[data-m="${CSS.escape(id)}"]`).forEach(el => el.classList.toggle('sel', S.compare.includes(id)));
  updCmpBar();
}
function updCmpBar() {
  const bar = $('#cmpbar'), n = S.compare.filter(id => getModel(id)).length;
  $('#cmpN').textContent = n;
  bar.classList.toggle('show', cur === 'gear' && n > 0);
}

/* ---------- картка моделі ---------- */
function openModel(id, tab = 'ov') {
  const m = getModel(id); if (!m) return;
  S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 8); save();
  const ser = seriesOf(m.series);
  const tabs = [['ov', 'Огляд']];
  if (ser && ser.codes && CODE_SETS[ser.codes]) tabs.push(['codes', 'Помилки']);
  if (ser && ser.settings && SETTINGS[ser.settings]) tabs.push(['set', 'Налаштування']);
  if (m.type !== 'pv') tabs.push(['compat', 'Сумісність']);
  tabs.push(['notes', 'Нотатки']);
  const fav = S.fav.includes('m:' + id);
  const sh = openSheet(m.model, `
    <div class="hero">
      <button class="ph" data-photo aria-label="Відкрити фото">${thumb(m)}<span class="cam">${ICON.cam}</span></button>
      <div><h3>${esc(brandName(m.brand))}</h3><div class="mute" style="font-size:14px;margin:2px 0 8px">${esc(ser ? ser.name : TYPE_NAME[m.type])}</div>
        <div class="kpis" style="display:flex;flex-wrap:wrap;gap:6px">${m.v ? '<span class="badge ok">✓ за даташитом</span>' : '<span class="badge warn">дані звірити</span>'}${m.user ? '<span class="badge lime">моя позиція</span>' : ''}</div></div>
    </div>
    <div class="tabs" data-tabs>${tabs.map(([k, n]) => `<button class="chip ${k === tab ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>
    <div data-tabbody></div>`, {
    full: true,
    head: `<button class="star ${fav ? 'on' : ''}" data-fav="m:${esc(id)}" aria-label="В обране">${ICON.star}</button><button class="icon-btn" data-medit aria-label="Редагувати">${ICON.edit}</button>`
  });
  sh.dataset.model = id;
  const body = $('[data-tabbody]', sh);
  const draw = t => {
    $$('[data-tab]', sh).forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    body.style.animation = 'none'; body.offsetHeight; body.style.animation = 'viewIn .35s cubic-bezier(.2,.8,.2,1)';
    if (t === 'ov') body.innerHTML = modelOverview(m, ser);
    if (t === 'codes') { const set = CODE_SETS[ser.codes]; body.innerHTML = `<div class="search" style="margin-bottom:10px">${ICON.search}<input type="search" placeholder="Код: F35…" data-mcq></div><div data-mcl>${set.list.map(c => codeAcc(ser.codes, c, false)).join('')}</div>${srcDet(set.src, !set.v)}`;
      $('[data-mcq]', body).oninput = e => { const k = codeKey(e.target.value), q = e.target.value.toLowerCase(); $$('.acc', body).forEach(a => { const c = set.list.find(x => ser.codes + ':' + x.c === a.dataset.ck); a.classList.toggle('hidden', !!q && !(codeKey(c.c).includes(k) && k) && !(c.ua + c.en).toLowerCase().includes(q)); }); }; }
    if (t === 'set') body.innerHTML = settingsHTML(ser.settings, ser.id);
    if (t === 'compat') body.innerHTML = compatHTML(m);
    if (t === 'notes') body.innerHTML = `<p class="mute" style="font-size:13.5px;margin-top:0">Особисті нотатки. Зберігаються лише на цьому пристрої й не потрапляють у файл синхронізації.</p><textarea data-mnote="${esc(id)}" placeholder="Нюанси монтажу, серійники, що спрацювало…" style="min-height:220px">${esc(S.notes[id] || '')}</textarea>`;
  };
  draw(tab);
  $('[data-tabs]', sh).onclick = e => { const b = e.target.closest('[data-tab]'); if (b) draw(b.dataset.tab); };
  $('[data-photo]', sh).onclick = () => openPhoto(id);
  $('[data-medit]', sh).onclick = () => editModel(id);
}
function modelOverview(m, ser) {
  const defs = F[m.type];
  const KK = { inv: ['acKw', 'pvKw', 'vmax', 'mppt', 'batA', 'parallel'], bat: ['kwh', 'usable', 'aRec', 'aMax', 'vnom', 'cycles'], pv: ['pmax', 'voc', 'isc', 'eff', 'kVoc', 'kPmax'] }[m.type];
  const key = KK.map(k => defs.find(d => d[0] === k)).map(d => [d, show(m, d)]).filter(x => x[1]);
  const rest = defs.map(d => [d, show(m, d)]).filter(x => x[1]);
  const docs = DOCS[m.brand];
  return `<div class="kgrid">${key.map(([d, s]) => `<div class="kpi"><div class="v">${esc(s)}</div><div class="l">${esc(d[1])}</div></div>`).join('')}</div>
    ${m.note ? `<div class="note" style="margin-bottom:12px">${esc(m.note)}</div>` : ''}
    <table class="spec">${rest.map(([d, s]) => `<tr><td>${d[5] ? '<span class="flag"></span>' : ''}${esc(d[1])}</td><td>${esc(s)}</td></tr>`).join('')}</table>
    ${m.variants && m.variants.length ? `<p class="mute" style="font-size:13px;margin:8px 0 0">Інші виконання з тими ж даними: ${esc(m.variants.join(', '))}</p>` : ''}
    ${m.src ? `<p class="mute" style="font-size:12.5px;margin:6px 0 12px">Джерело: ${esc(m.src)}</p>` : ''}
    <div class="links">
      ${ser && ser.ds ? `<a href="${esc(ser.ds)}" target="_blank" rel="noopener">Даташит серії <span>PDF ↗</span></a>` : ''}
      ${ser && ser.man ? `<a href="${esc(ser.man)}" target="_blank" rel="noopener">Мануал (коди помилок, меню) <span>PDF ↗</span></a>` : ''}
      ${docs ? `<a href="${esc(docs.url)}" target="_blank" rel="noopener">Документація ${esc(docs.name)} <span>сайт ↗</span></a>` : ''}
      ${docs && docs.app && docs.app !== '—' ? `<div class="note" style="font-size:13.5px">Додаток для моніторингу і керування: <b>${esc(docs.app)}</b></div>` : ''}
    </div>`;
}
const srcDet = (s, warn) => s ? `<details class="srcd"><summary>${warn ? '⚠ Дані неповні · джерело' : 'Джерело даних'}</summary><p>${esc(s)}</p></details>` : '';
function settingsHTML(sid, serId) {
  const st = SETTINGS[sid];
  return `<div class="sec" style="margin-top:0"><h3>Готові рецепти</h3></div>
    ${st.recipes.map((r, ri) => { const k = sid + ':' + ri, done = S.recipes[k] || []; return `<div class="acc recipe" data-rk="${esc(k)}"><button data-acc><span class="code" style="min-width:auto">✓ ${done.length}/${r.steps.length}</span><span class="tt">${esc(r.name)}</span>${ICON.chev}</button><div class="ab"><div><div class="ai"><ul>${r.steps.map((s, i) => `<li><input type="checkbox" data-rstep="${esc(k)}|${i}" ${done.includes(i) ? 'checked' : ''}><span><b>${esc(s[0])}</b> → ${esc(s[1])}</span></li>`).join('')}</ul><p class="mute" style="font-size:13.5px">${esc(r.note)}</p></div></div></div></div>`; }).join('')}
    <div class="sec"><h3>Параметри меню</h3></div>
    ${st.groups.map(g => `<div class="acc"><button data-acc><span class="code" style="min-width:auto;font-size:13px">${esc(g.g)}</span><span class="tt">${esc(g.ua)}<small>${g.items.length} параметрів</small></span>${ICON.chev}</button><div class="ab"><div><div class="ai">
      ${g.items.map(p => `<div style="padding:10px 0;border-bottom:1px solid var(--line)" data-pname="${esc(p.p)}"><div style="font-weight:800;font-size:15.5px">${esc(p.p)} ${p.d ? '<span class="badge red">⚠ обережно</span>' : ''}</div><div class="pathline">${esc(p.path)} → ${esc(p.p)}</div><div>${esc(p.ua)}</div><div class="mute" style="font-size:13.5px;margin-top:4px">Варіанти: ${esc(p.opts)}</div><div style="font-size:14px;margin-top:4px"><b style="color:var(--lime-t)">Типово:</b> ${esc(p.val)}</div>${p.warn ? `<div class="warnbox" style="margin-top:6px;font-size:13.5px">${esc(p.warn)}</div>` : ''}</div>`).join('')}
    </div></div></div></div>`).join('')}${srcDet(st.src)}`;
}
function compatHTML(m) {
  const rows = allCompat().filter(c => m.type === 'inv' ? c.inv === m.series : c.bat === m.id);
  const st = { off: ['Офіційно', 'ok'], exp: ['За досвідом', 'warn'], no: ['Не працює', 'red'] };
  const other = c => m.type === 'inv' ? (getModel(c.bat) || { model: c.bat, brand: '' }) : seriesOf(c.inv) || { name: c.inv };
  return `${rows.length ? rows.map(c => { const o = other(c); return `<div class="res-item" style="cursor:default"><span class="badge ${st[c.st][1]}">${st[c.st][0]}</span><span><b>${esc(m.type === 'inv' ? brandName(o.brand) + ' ' + o.model : o.name)}</b><small>${esc(c.link)}${c.note ? ' · ' + esc(c.note) : ''}</small></span></div>`; }).join('') : '<div class="empty">Записів про сумісність ще немає</div>'}
    <div class="note" style="font-size:13.5px;margin:10px 0">Список офіційної сумісності виробник оновлює — перед купівлею звіряйте з актуальним PDF на сайті бренду.</div>
    <button class="btn block" data-addcompat>${ICON.plus.replace('<svg', '<svg style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2.2"')} Додати сумісність</button>`;
}
function addCompat(m) {
  const invs = [...SERIES, ...(S.series || [])].filter(s => allModels().some(x => x.type === 'inv' && x.series === s.id));
  const bats = allModels().filter(x => x.type === 'bat');
  const sh = openSheet('Сумісність', `
    <div class="field"><label>Інвертор (серія)</label><select data-ci>${invs.map(s => `<option value="${esc(s.id)}" ${m.type === 'inv' && m.series === s.id ? 'selected' : ''}>${esc(brandName(s.brand) + ' ' + s.name)}</option>`).join('')}</select></div>
    <div class="field"><label>Акумулятор</label><select data-cb>${bats.map(b => `<option value="${esc(b.id)}" ${m.id === b.id ? 'selected' : ''}>${esc(brandName(b.brand) + ' ' + b.model)}</option>`).join('')}</select></div>
    <div class="row2"><div class="field"><label>Статус</label><select data-cs><option value="exp">За досвідом</option><option value="off">Офіційно</option><option value="no">Не працює</option></select></div>
    <div class="field"><label>Зв'язок</label><input type="text" data-cl value="CAN"></div></div>
    <div class="field"><label>Примітка</label><input type="text" data-cn placeholder="Протокол, прошивка, кабель…"></div>
    <button class="btn lime block" data-csave>Зберегти</button>`);
  $('[data-csave]', sh).onclick = () => {
    S.compat.push({ inv: $('[data-ci]', sh).value, bat: $('[data-cb]', sh).value, st: $('[data-cs]', sh).value, link: $('[data-cl]', sh).value, note: $('[data-cn]', sh).value, user: true });
    save(); closeSheet(); toast('Додано');
    const msh = top(); if (msh && msh.dataset.model) { const tb = $('[data-tabbody]', msh); tb.innerHTML = compatHTML(getModel(msh.dataset.model)); }
  };
}

/* ---------- редагування / додавання ---------- */
function editModel(id) {
  const m0 = id ? getModel(id) : { id: '', type: gType, brand: 'deye', series: '', model: '', f: {}, v: false, status: 'Продається', phase: 1, bat: 'LV', hybrid: 'Гібрид', note: '' };
  const m = JSON.parse(JSON.stringify(m0));
  const brands = [...new Set([...Object.keys(DOCS).filter(b => b !== 'pvgis'), ...allModels().map(x => x.brand)])];
  const sers = [...SERIES, ...(S.series || [])];
  const fieldHTML = t => F[t].filter(d => !['phase', 'bat', 'hybrid'].includes(d[0])).map(d => {
    const [k, l, u, kind] = d, v = (m.f || {})[k];
    if (kind === 'bool') return `<label class="toggle"><input type="checkbox" data-f="${k}" ${v ? 'checked' : ''}> ${esc(l)}</label>`;
    return `<div class="field"><label>${esc(l)}${u ? ', ' + esc(u) : ''}</label><input type="${kind === 'num' ? 'number' : 'text'}" step="any" inputmode="${kind === 'num' ? 'decimal' : 'text'}" data-f="${k}" value="${esc(v ?? '')}"></div>`;
  }).join('');
  const sh = openSheet(id ? 'Редагувати' : 'Нова позиція', `
    ${id ? '' : `<div class="seg" data-etype><span class="pill"></span>${['inv', 'bat', 'pv'].map(t => `<button data-t="${t}" class="${t === m.type ? 'on' : ''}">${TYPE_NAME[t]}</button>`).join('')}</div>`}
    <div class="field"><label>Модель</label><input type="text" data-e="model" value="${esc(m.model)}" placeholder="Напр. SUN-8K-SG05LP1-EU-SM2"></div>
    <div class="row2"><div class="field"><label>Бренд</label><select data-e="brand">${brands.map(b => `<option value="${esc(b)}" ${b === m.brand ? 'selected' : ''}>${esc(brandName(b))}</option>`).join('')}<option value="__new">+ Новий бренд…</option></select></div>
    <div class="field"><label>Статус</label><select data-e="status">${['Продається', 'Знята з виробництва', 'Під замовлення'].map(s => `<option ${s === m.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
    <div class="field"><label>Серія (коди помилок і налаштування беруться з неї)</label><select data-e="series"><option value="">— без серії —</option>${sers.map(s => `<option value="${esc(s.id)}" ${s.id === m.series ? 'selected' : ''}>${esc(brandName(s.brand) + ' · ' + s.name)}</option>`).join('')}</select></div>
    <div data-invonly class="${m.type === 'inv' ? '' : 'hidden'}"><div class="row3">
      <div class="field"><label>Фази</label><select data-e="phase"><option value="1" ${m.phase === 1 ? 'selected' : ''}>1</option><option value="3" ${m.phase === 3 ? 'selected' : ''}>3</option></select></div>
      <div class="field"><label>АКБ</label><select data-e="bat"><option ${m.bat === 'LV' ? 'selected' : ''}>LV</option><option ${m.bat === 'HV' ? 'selected' : ''}>HV</option></select></div>
      <div class="field"><label>Тип</label><select data-e="hybrid">${['Гібрид', 'Мережевий', 'Автономний', 'Інвертор-зарядний'].map(s => `<option ${s === m.hybrid ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div></div>
    <div data-fields>${fieldHTML(m.type)}</div>
    <div class="field"><label>Опис / нюанси</label><textarea data-e="note" style="min-height:90px">${esc(m.note || '')}</textarea></div>
    <label class="toggle"><input type="checkbox" data-e="v" ${m.v ? 'checked' : ''}> Дані звірені з даташитом</label>
    <div class="row2" style="margin-top:14px">${id ? '<button class="btn danger" data-edel>Прибрати</button>' : '<span></span>'}<button class="btn lime" data-esave>Зберегти</button></div>`, { full: true });
  const seg = $('[data-etype]', sh);
  if (seg) { segPill(seg); seg.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; m.type = b.dataset.t; m.f = {}; $$('button', seg).forEach(x => x.classList.toggle('on', x === b)); segPill(seg); $('[data-fields]', sh).innerHTML = fieldHTML(m.type); $('[data-invonly]', sh).classList.toggle('hidden', m.type !== 'inv'); }; }
  $('[data-e="brand"]', sh).onchange = e => {
    if (e.target.value !== '__new') return;
    const sh2 = openSheet('Новий бренд', `<div class="field"><label>Назва</label><input type="text" data-nb></div><button class="btn lime block" data-nbs>Додати</button>`);
    $('[data-nbs]', sh2).onclick = () => { const n = $('[data-nb]', sh2).value.trim(); if (!n) return; const key = 'u-' + norm(n); S.brands = S.brands || {}; S.brands[key] = n; save(); const sel = $('[data-e="brand"]', sh); sel.insertAdjacentHTML('afterbegin', `<option value="${esc(key)}">${esc(n)}</option>`); sel.value = key; closeSheet(); };
  };
  $('[data-esave]', sh).onclick = () => {
    const g = k => $(`[data-e="${k}"]`, sh);
    m.model = g('model').value.trim(); if (!m.model) { toast('Вкажіть назву моделі'); return; }
    m.brand = g('brand').value === '__new' ? 'deye' : g('brand').value; m.status = g('status').value; m.series = g('series').value; m.note = g('note').value; m.v = g('v').checked;
    if (m.type === 'inv') { m.phase = +g('phase').value; m.bat = g('bat').value; m.hybrid = g('hybrid').value; }
    m.f = {}; $$('[data-f]', sh).forEach(el => { const d = F[m.type].find(x => x[0] === el.dataset.f); if (el.type === 'checkbox') m.f[d[0]] = el.checked; else if (el.value !== '') m.f[d[0]] = d[3] === 'num' ? num(el.value) : el.value; });
    if (!m.id) m.id = 'u-' + norm(m.model) + '-' + Date.now().toString(36);
    delete m.user; S.models[m.id] = m; save();
    closeSheet(); toast('Збережено');
    if (id) { const msh = stack.find(s => s.dataset.model === id); if (msh) { closeSheet(); setTimeout(() => openModel(m.id), 300); } }
    render[cur] && render[cur]();
  };
  const del = $('[data-edel]', sh);
  if (del) del.onclick = () => confirmBox(BASE_MODELS.some(b => b.id === id) ? 'Сховати цю модель з каталогу? Її можна повернути в меню → «Сховані позиції».' : 'Видалити вашу позицію разом з фото?', 'Так', () => {
    if (BASE_MODELS.some(b => b.id === id)) { if (!S.hidden.includes(id)) S.hidden.push(id); delete S.models[id]; }
    else { delete S.models[id]; idbDel(id); }
    S.compare = S.compare.filter(x => x !== id); save(); closeSheet(); closeSheet(); render[cur](); toast('Готово');
  });
}

/* ---------- перегляд фото ---------- */
function openPhoto(id) {
  const m = getModel(id); if (!m) return;
  const own = photos.has(id), dsrc = docSrc(m), doc = !!dsrc, src = own ? photos.get(id) : dsrc, pn = (photoOf(m) || {}).n;
  const sh = openSheet(m.model, `${src ? `<div class="pview ${own ? '' : 'doc'}" data-pz><img alt="${esc(m.model)}" src="${src}"></div>
      <p class="mute" style="font-size:13px;margin:8px 2px 12px">${own ? 'Ваше фото.' : photoOf(m) ? `Фото з сайту або даташиту виробника.${pn ? ' ' + esc(pn) : ''}` : `Зображення з документації виробника${m.src ? ': ' + esc(String(m.src).split(' — ')[0]) : ''}.`} Торкніться фото, щоб збільшити.</p>`
    : `<div class="empty" style="margin-bottom:12px">Для цієї моделі в документації немає фото.<br>Можна додати своє — з телефона або зі скриншота сайту.</div>`}
    <button class="btn lime block" data-pnew>${src ? 'Замінити фото' : 'Додати фото'}</button>
    ${own ? `<button class="btn block" style="margin-top:8px" data-pback>${doc ? 'Повернути фото з документації' : 'Прибрати моє фото'}</button>` : ''}`, { full: !!src });
  const pz = $('[data-pz]', sh); if (pz) pz.onclick = () => pz.classList.toggle('zoom');
  sh.dataset.photo = id;
  $('[data-pnew]', sh).onclick = () => pickPhoto(id);
  const pb = $('[data-pback]', sh); if (pb) pb.onclick = () => { idbDel(id); closeSheet(); refreshPhoto(id); toast(doc ? 'Повернуто фото з документації' : 'Фото прибрано'); };
}

/* ---------- фото з обрізкою ---------- */
function pickPhoto(id) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const url = URL.createObjectURL(f); const img = new Image(); img.onload = () => cropper(id, img, url); img.onerror = () => toast('Не вдалося відкрити зображення'); img.src = url; };
  inp.click();
}
function cropper(id, img, url) {
  const sh = openSheet('Обрізати фото', `<div class="crop" data-crop><canvas width="680" height="680"></canvas><div class="grid"></div></div>
    <div class="field" style="margin-top:14px"><label>Масштаб</label><input type="range" min="1" max="4" step="0.01" value="1" data-zoom></div>
    <p class="mute" style="font-size:13px;margin-top:-4px">Перетягуйте фото пальцем, щоб вибрати кадр. Усі картки мають однаковий квадратний формат.</p>
    <div class="row2">${photos.has(id) ? '<button class="btn danger" data-pdel>Прибрати фото</button>' : '<span></span>'}<button class="btn lime" data-psave>Зберегти</button></div>`, { onClose: () => URL.revokeObjectURL(url) });
  const cv = $('canvas', sh), ctx = cv.getContext('2d'), box = $('[data-crop]', sh), Z = $('[data-zoom]', sh);
  const W = cv.width, base = Math.max(W / img.width, W / img.height);
  let z = 1, x = 0, y = 0;
  const clamp = () => { const s = base * z, w = img.width * s, h = img.height * s; x = Math.min(0, Math.max(W - w, x)); y = Math.min(0, Math.max(W - h, y)); };
  const draw = () => { clamp(); const s = base * z; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, W); ctx.drawImage(img, x, y, img.width * s, img.height * s); };
  x = (W - img.width * base) / 2; y = (W - img.height * base) / 2; draw();
  const zoomTo = (nz, cx = W / 2, cy = W / 2) => { nz = Math.max(1, Math.min(4, nz)); const k = nz / z; x = cx - (cx - x) * k; y = cy - (cy - y) * k; z = nz; Z.value = z; draw(); };
  Z.oninput = () => zoomTo(+Z.value);
  const pts = new Map(); let last = null, lastD = 0;
  const scale = () => W / box.clientWidth;
  box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; lastD = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  box.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (lastD) { const r = box.getBoundingClientRect(); zoomTo(z * d / lastD, ((a[0] + b[0]) / 2 - r.left) * scale(), ((a[1] + b[1]) / 2 - r.top) * scale()); } lastD = d; return; }
    x += (e.clientX - last[0]) * scale(); y += (e.clientY - last[1]) * scale(); last = [e.clientX, e.clientY]; draw();
  });
  const up = e => { pts.delete(e.pointerId); lastD = 0; if (pts.size === 1) last = [...pts.values()][0]; };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('wheel', e => { e.preventDefault(); const r = box.getBoundingClientRect(); zoomTo(z * (e.deltaY < 0 ? 1.08 : 0.93), (e.clientX - r.left) * scale(), (e.clientY - r.top) * scale()); }, { passive: false });
  $('[data-psave]', sh).onclick = () => {
    const out = document.createElement('canvas'); out.width = out.height = 600;
    out.getContext('2d').drawImage(cv, 0, 0, 600, 600);
    let data = out.toDataURL('image/webp', 0.84); if (!data.startsWith('data:image/webp')) data = out.toDataURL('image/jpeg', 0.84);
    idbPut(id, data); closeSheet(); toast('Фото збережено'); refreshPhoto(id);
  };
  const pd = $('[data-pdel]', sh); if (pd) pd.onclick = () => { idbDel(id); closeSheet(); refreshPhoto(id); };
}
function refreshPhoto(id) {
  const m = getModel(id); if (!m) return;
  if (m._w) $$(`[data-wm="${CSS.escape(id.slice(2))}"] .thumb`).forEach(t => t.innerHTML = thumb(m));
  $$(`[data-m="${CSS.escape(id)}"] .thumb`).forEach(t => t.innerHTML = thumb(m));
  const msh = stack.find(s => s.dataset.model === id); if (msh) $('[data-photo]', msh).innerHTML = thumb(m) + `<span class="cam">${ICON.cam}</span>`;
  stack.filter(s => s.dataset.photo === id).forEach(s => { const im = $('[data-pz] img', s); if (im && photos.has(id)) { im.src = photos.get(id); im.parentElement.classList.remove('doc'); } });
}

/* ---------- порівняння ---------- */
function openCompare(ids) {
  const ms = (ids || S.compare).map(getModel).filter(Boolean);
  if (ms.length < 2) { toast('Додайте ще хоча б одну модель'); return; }
  const t = ms[0].type, defs = F[t];
  let diffOnly = false;
  const sh = openSheet('Порівняння', `<label class="toggle" style="margin-bottom:8px"><input type="checkbox" data-diff> Лише відмінності</label><div class="cmp-wrap" data-cw></div>
    <p class="mute" style="font-size:12.5px;margin-top:10px">▲ — краще значення в рядку. Крапка — критичний параметр. Сіре «—» — немає даних, а не «гірше».</p>
    <div class="sec"><h3>Обрати для клієнта</h3></div><div class="wz-alts" style="margin-top:0">${ms.map(m => `<button class="chip" data-cpick="${esc(m.id)}">✓ ${esc(brandName(m.brand) + ' ' + m.model)}</button>`).join('')}</div>`, { full: true });
  sh.addEventListener('click', e => {
    const b = e.target.closest('[data-cpick]'); if (!b) return; const m = getModel(b.dataset.cpick); if (!m) return;
    const kp = F[m.type].filter(d => d[5]).map(d => { const s = show(m, d); return s ? `${d[1]}: ${s}` : ''; }).filter(Boolean).slice(0, 5);
    pickClient(c => addPick(c, { t: 'Обрано з порівняння', dept: 'sun', lines: [`${brandName(m.brand)} ${m.model}`, ...kp, `Порівнювали з: ${ms.filter(x => x !== m).map(x => x.model).join(', ')}`] }));
  });
  const draw = () => {
    const rows = [...defs.filter(d => d[5]), ...defs.filter(d => !d[5])].map(d => {
      const vals = ms.map(m => val(m, d[0]));
      const shown = ms.map(m => show(m, d));
      if (shown.every(s => !s)) return '';
      if (diffOnly && shown.every(s => s === shown[0])) return '';
      let best = -1;
      if (d[3] === 'num' && d[4]) { const nums = vals.map(v => typeof v === 'number' ? v : NaN); const ok = nums.filter(isFinite); if (ok.length > 1 && new Set(ok).size > 1) { const b = d[4] === 'hi' ? Math.max(...ok) : Math.min(...ok); best = b; } return `<tr class="${d[5] ? 'crit' : ''}"><td>${esc(d[1])}</td>${shown.map((s, i) => `<td class="${!s ? 'na' : (best !== -1 && nums[i] === best ? 'best' : '')}">${esc(s || '—')}</td>`).join('')}</tr>`; }
      return `<tr class="${d[5] ? 'crit' : ''}"><td>${esc(d[1])}</td>${shown.map(s => `<td class="${s ? '' : 'na'}">${esc(s || '—')}</td>`).join('')}</tr>`;
    }).join('');
    const compatRow = t === 'inv' ? `<tr><td>Сумісні АКБ</td>${ms.map(m => `<td>${esc(allCompat().filter(c => c.inv === m.series && c.st !== 'no').map(c => (getModel(c.bat) || {}).model).filter(Boolean).join(', ') || '—')}</td>`).join('')}</tr>` : '';
    const notes = `<tr><td>Нотатки / нюанси</td>${ms.map(m => `<td style="white-space:normal;min-width:160px;font-size:13px">${esc([m.note, S.notes[m.id]].filter(Boolean).join(' · ') || '—')}</td>`).join('')}</tr>`;
    $('[data-cw]', sh).innerHTML = `<table class="cmp"><thead><tr><th>Параметр</th>${ms.map(m => `<th><div class="thumb" style="width:44px;height:44px;border-radius:10px;margin-bottom:6px">${thumb(m)}</div>${esc(brandName(m.brand))}<br><b>${esc(m.model)}</b></th>`).join('')}</tr></thead><tbody>${rows}${compatRow}${notes}</tbody></table>`;
  };
  draw();
  $('[data-diff]', sh).onchange = e => { diffOnly = e.target.checked; draw(); };
}

/* ================= калькулятори ================= */
const CALCS = [
  ['pv', 'Потужність СЕС', 'за споживанням', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg>'],
  ['inv', 'Інвертор', 'за приладами і пусками', '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 14l2-3 2 4 2-3"/></svg>'],
  ['bat', 'Акумулятори', 'резерв на N годин', '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="16" height="12" rx="2"/><path d="M21 11v4M8 13h6"/></svg>'],
  ['str', 'Стрінги', 'панелей у ланцюжку', '<svg viewBox="0 0 24 24"><rect x="2" y="8" width="5" height="8" rx="1"/><rect x="9.5" y="8" width="5" height="8" rx="1"/><rect x="17" y="8" width="5" height="8" rx="1"/><path d="M7 12h2.5M14.5 12H17"/></svg>'],
  ['cab', 'Кабель', 'переріз і падіння напруги', '<svg viewBox="0 0 24 24"><path d="M4 18c4 0 4-12 8-12s4 12 8 12"/><circle cx="4" cy="18" r="1.5"/><circle cx="20" cy="18" r="1.5"/></svg>'],
  ['brk', 'Автомат', 'за таблицями курсу', '<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 7v5M10 12h4"/></svg>'],
  ['row', 'Відстань між рядами', 'без зимової тіні', '<svg viewBox="0 0 24 24"><path d="M3 18 8 8h3l-5 10M13 18l5-10h3l-5 10M2 20h20"/></svg>'],
  ['tilt', 'Кут нахилу', 'рік, літо, зима', '<svg viewBox="0 0 24 24"><path d="M3 20h18M5 20 17 8"/><path d="M11 20a6 6 0 0 0-1.8-4.3"/></svg>']
];
render.calc = () => {
  const v = $('#v-calc');
  v.innerHTML = `<h1 class="h-title">Розрахунок</h1>
    <button class="wz-tile" data-calc="sys"><span class="ci"><svg viewBox="0 0 24 24"><path d="M4 6h10M4 12h7M4 18h5"/><path d="m14 15 2.5 2.5L21 12"/></svg></span><span><b>Підбір системи</b><small>Кілька питань → інвертор, АКБ, панелі</small></span><svg class="chev" viewBox="0 0 24 24" style="transform:rotate(-90deg)"><path d="m6 9 6 6 6-6"/></svg></button>
    <div class="cgrid stagger">${CALCS.map(([k, t, s, i]) => `<button class="ctile" data-calc="${k}"><span class="ci">${i}</span><span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>
    ${S.calcs.some(c => (c.d || 'sun') === 'sun') ? `<div class="sec"><h3>Збережені розрахунки</h3></div>${S.calcs.map((c, i) => [c, i]).filter(([c]) => (c.d || 'sun') === 'sun').reverse().map(([c, i]) => `<div class="res-item"><span><b>${esc(c.name)}</b><small>${esc(c.sum)} · ${esc(c.date)}</small></span><button class="icon-btn" style="margin-left:auto" data-calcdel="${i}" aria-label="Видалити">${ICON.close}</button></div>`).join('')}` : ''}`;
  stagger(v);
};
const sel = (models, cur, attr) => `<select ${attr}>${models.map(m => `<option value="${esc(m.id)}" ${m.id === cur ? 'selected' : ''}>${esc(brandName(m.brand) + ' ' + m.model)}</option>`).join('')}</select>`;
function numIn(label, attr, value, unit = '', step = 'any') { return `<div class="field"><label>${label}${unit ? ', ' + unit : ''}</label><input type="number" inputmode="decimal" step="${step}" ${attr} value="${value}"></div>`; }
function saveCalc(name, sum) { const d = new Date(); S.calcs.push({ name, sum, d: S.dept, date: d.toLocaleDateString('uk-UA') }); S.calcs = S.calcs.slice(-30); save(); toast('Розрахунок збережено'); }
function askSave(sum) {
  const sh = openSheet('Зберегти розрахунок', `<div class="field"><label>Назва (об'єкт, клієнт)</label><input type="text" data-cn placeholder="Будинок, вул. …"></div><button class="btn lime block" data-cs>Зберегти</button><button class="btn block" style="margin-top:8px" data-ccli>👤 Додати клієнту</button>`);
  $('[data-cs]', sh).onclick = () => { saveCalc($('[data-cn]', sh).value.trim() || 'Розрахунок', sum); closeSheet(); };
  $('[data-ccli]', sh).onclick = () => { const t = $('[data-cn]', sh).value.trim() || 'Розрахунок'; closeSheet(); pickClient(c => addPick(c, { t, dept: S.dept, lines: [sum] })); };
}
const CALC = {};
CALC.pv = () => {
  const panels = allModels().filter(m => m.type === 'pv');
  const yr = REGION.monthly.reduce((a, b) => a + b, 0);
  const sh = openSheet('Потужність СЕС', `
    <div class="result"><div class="lbl">Потрібна потужність панелей</div><div class="big" data-o="kw">—</div>
      <div class="sub"><div>Панелей<b data-o="n">—</b></div><div>Генерація на рік<b data-o="gen">—</b></div><div>Зима (грудень)<b data-o="dec">—</b></div><div>Літо (липень)<b data-o="jul">—</b></div></div>
      <div class="formula" data-o="f"></div></div>
    <div class="row2">${numIn('Споживання на місяць', 'data-i="mon"', 400, 'кВт·год')}${numIn('Покрити від споживання', 'data-i="cov"', 100, '%')}</div>
    ${numIn('Виробіток 1 кВт за рік', 'data-i="y"', yr, 'кВт·год')}
    <div class="field"><label>Панель</label>${sel(panels, 'longi-lr7-54hvb-485m', 'data-i="p"')}</div>
    <p class="mute" style="font-size:13px">Виробіток — орієнтовний для ${esc(REGION.name)} при 35° на південь. Інша орієнтація: схід/захід ≈ −15…20 %.</p>
    <div class="row2"><button class="btn" data-save>Зберегти</button><button class="btn lime" data-pick>Підібрати інвертор</button></div>`);
  let last = {};
  const run = () => {
    const g = k => num($(`[data-i="${k}"]`, sh).value);
    const yearNeed = g('mon') * 12 * g('cov') / 100, kw = yearNeed / g('y');
    const p = getModel($('[data-i="p"]', sh).value), n = Math.ceil(kw * 1000 / ((p && p.f.pmax) || 450));
    const real = n * ((p && p.f.pmax) || 450) / 1000, k = real / 1;
    $('[data-o="kw"]', sh).innerHTML = isFinite(kw) ? `${fmt(kw, 2)}<small>кВт</small>` : '—';
    $('[data-o="n"]', sh).textContent = isFinite(n) ? `${n} шт. = ${fmt(real, 2)} кВт` : '—';
    $('[data-o="gen"]', sh).textContent = fmt(real * g('y'), 0) + ' кВт·год';
    $('[data-o="dec"]', sh).textContent = fmt(real * REGION.monthly[11] * g('y') / yr, 0) + ' кВт·год';
    $('[data-o="jul"]', sh).textContent = fmt(real * REGION.monthly[6] * g('y') / yr, 0) + ' кВт·год';
    $('[data-o="f"]', sh).textContent = `${fmt(g('mon'), 0)} × 12 × ${g('cov')}% ÷ ${fmt(g('y'), 0)} = ${fmt(kw, 2)} кВт. Панелей: ${fmt(kw * 1000, 0)} Вт ÷ ${(p && p.f.pmax) || 450} Вт однієї панелі = ${fmt(kw * 1000 / ((p && p.f.pmax) || 450), 1)} → ${n} шт. (вгору). Взимку генерація в 4–5 разів менша, ніж улітку — для зимового покриття потрібна мережа або АКБ.`;
    last = { kw: real, sum: `${fmt(real, 2)} кВт PV, ${n} панелей` };
  };
  sh.addEventListener('input', run); run();
  $('[data-save]', sh).onclick = () => askSave(last.sum);
  $('[data-pick]', sh).onclick = () => suggest({ type: 'inv', pvKw: last.kw, title: `Інвертор під ${fmt(last.kw, 1)} кВт панелей` });
};
const APPL = [['Холодильник', 150, 4.5], ['Кондиціонер', 1500, 3], ['Насос (з двигуном)', 1100, 2.5], ['Чайник', 2000, 1], ['Пральна машина', 800, 2.5], ['Мікрохвильова піч', 1000, 1], ['Компресор', 1200, 3], ['Пилосос', 1500, 1.7], ['Електроплита', 2000, 1], ['Електродриль', 700, 1.7], ['Освітлення', 200, 1], ['Роутер, ТВ, ноутбук', 250, 1], ['Насос котла', 100, 3], ['Бойлер', 2000, 1]];
CALC.inv = () => {
  let rows = S.applRows || [['Холодильник', 150, 4.5, 1], ['Освітлення', 200, 1, 1], ['Роутер, ТВ, ноутбук', 250, 1, 1], ['Насос котла', 100, 3, 1]];
  const sh = openSheet('Інвертор за приладами', `
    <div class="result"><div class="lbl">Рекомендований номінал інвертора</div><div class="big" data-o="kw">—</div>
      <div class="sub"><div>Одночасне навантаження<b data-o="sum">—</b></div><div>Найгірший пуск<b data-o="peak">—</b></div></div>
      <div class="formula" data-o="f"></div></div>
    <div class="appl mute" style="font-size:12px;font-weight:700"><span>Прилад</span><span>Вт</span><span>× пуск</span><span></span></div>
    <div data-rows></div>
    <div class="row2" style="margin:6px 0 12px"><select data-addsel><option value="">+ Прилад з таблиці…</option>${APPL.map((a, i) => `<option value="${i}">${a[0]} (${a[1]} Вт)</option>`).join('')}</select><button class="btn" data-addrow>+ Свій</button></div>
    <div class="row2"><div class="field"><label>Фази</label><select data-ph><option value="1">1 фаза</option><option value="3">3 фази</option></select></div>${numIn('Запас', 'data-res', 25, '%')}</div>
    <div class="row2"><button class="btn" data-save>Зберегти</button><button class="btn lime" data-pick>Підібрати моделі</button></div>`);
  let last = {};
  const drawRows = () => { $('[data-rows]', sh).innerHTML = rows.map((r, i) => `<div class="appl" data-r="${i}"><input type="text" value="${esc(r[0])}" data-c="0"><input type="number" inputmode="decimal" value="${r[1]}" data-c="1"><input type="number" inputmode="decimal" step="0.1" value="${r[2]}" data-c="2"><button class="x" data-rm="${i}" aria-label="Прибрати">×</button></div>`).join(''); };
  const run = () => {
    rows = $$('[data-r]', sh).map(el => [$('[data-c="0"]', el).value, num($('[data-c="1"]', el).value) || 0, num($('[data-c="2"]', el).value) || 1, 1]);
    S.applRows = rows; save();
    const sum = rows.reduce((a, r) => a + r[1], 0);
    const worst = rows.reduce((a, r) => Math.max(a, r[1] * (r[2] - 1)), 0);
    const peak = sum + worst, res = num($('[data-res]', sh).value) || 0, kw = sum * (1 + res / 100) / 1000;
    $('[data-o="kw"]', sh).innerHTML = `${fmt(kw, 1)}<small>кВт</small>`;
    $('[data-o="sum"]', sh).textContent = fmt(sum / 1000, 2) + ' кВт';
    $('[data-o="peak"]', sh).textContent = fmt(peak / 1000, 2) + ' кВт';
    $('[data-o="f"]', sh).textContent = `Номінал = навантаження × (1 + запас). Пік = навантаження + найбільший пусковий «надлишок» одного приладу (двигуни рідко стартують одночасно). Пікову потужність інвертора звіряйте з «Пікова потужність» у картці.`;
    last = { kw, peak: peak / 1000, phase: +$('[data-ph]', sh).value, sum: `Інвертор ≥ ${fmt(kw, 1)} кВт, пік ${fmt(peak / 1000, 1)} кВт` };
  };
  drawRows(); run();
  sh.addEventListener('input', run);
  $('[data-ph]', sh).onchange = run;
  sh.addEventListener('click', e => { const rm = e.target.closest('[data-rm]'); if (rm) { rows.splice(+rm.dataset.rm, 1); drawRows(); run(); } });
  $('[data-addsel]', sh).onchange = e => { const a = APPL[+e.target.value]; if (!a) return; rows.push([a[0], a[1], a[2], 1]); e.target.value = ''; drawRows(); run(); };
  $('[data-addrow]', sh).onclick = () => { rows.push(['Прилад', 500, 1, 1]); drawRows(); run(); };
  $('[data-save]', sh).onclick = () => askSave(last.sum);
  $('[data-pick]', sh).onclick = () => suggest({ type: 'inv', acKw: last.kw, phase: last.phase, peakKw: last.peak, title: `Інвертор ≥ ${fmt(last.kw, 1)} кВт, ${last.phase}Ф` });
};
CALC.bat = () => {
  const bats = allModels().filter(m => m.type === 'bat' && m.f.kwh);
  const sh = openSheet('Акумулятори', `
    <div class="result"><div class="lbl">Потрібна енергія АКБ</div><div class="big" data-o="kwh">—</div>
      <div class="sub"><div>Модулів за енергією<b data-o="ne">—</b></div><div>Модулів за струмом<b data-o="ni">—</b></div><div>Струм розряду<b data-o="i">—</b></div><div>Рекомендовано<b data-o="n" style="color:var(--lime-t)">—</b></div></div>
      <div class="formula" data-o="f"></div></div>
    <div class="row2">${numIn('Резервне навантаження', 'data-i="p"', 1.5, 'кВт')}${numIn('Годин автономії', 'data-i="h"', 6, 'год')}</div>
    <div class="row2">${numIn('Пікове навантаження', 'data-i="pk"', 4, 'кВт')}${numIn('ККД інвертора', 'data-i="eff"', 93, '%')}</div>
    <div class="field"><label>Модель АКБ</label>${sel(bats, 'deye-se-g5_1-pro-b', 'data-i="b"')}</div>
    <div class="row2"><button class="btn" data-save>Зберегти</button><button class="btn lime" data-pick>Показати АКБ</button></div>`);
  let last = {};
  const run = () => {
    const g = k => num($(`[data-i="${k}"]`, sh).value);
    const b = getModel($('[data-i="b"]', sh).value), f = b ? b.f : {};
    const dod = (f.dod || 90) / 100, eff = (g('eff') || 93) / 100;
    const need = g('p') * g('h') / dod / eff;
    const ne = Math.ceil(need / (f.kwh || 5));
    const v = f.vnom || 51.2, I = g('pk') * 1000 / (v * 0.95 /*низька напруга при розряді*/) / eff;
    const ni = f.aRec ? Math.ceil(I / f.aRec) : NaN;
    const n = Math.max(ne, isFinite(ni) ? ni : 0);
    $('[data-o="kwh"]', sh).innerHTML = `${fmt(need, 1)}<small>кВт·год</small>`;
    $('[data-o="ne"]', sh).textContent = ne + ' шт.';
    $('[data-o="ni"]', sh).textContent = isFinite(ni) ? ni + ' шт.' : 'немає даних';
    $('[data-o="i"]', sh).textContent = fmt(I, 0) + ' А';
    $('[data-o="n"]', sh).textContent = `${n} × ${b ? b.model : ''}`;
    $('[data-o="f"]', sh).textContent = `Енергія = ${g('p')} кВт × ${g('h')} год ÷ DoD ${Math.round(dod * 100)}% ÷ ККД ${Math.round(eff * 100)}%. Струм = пік ÷ напруга АКБ; на модуль — не більше рекомендованого (${f.aRec || '?'} А), інакше BMS обмежить потужність.`;
    last = { need, sum: `${n} × ${b ? b.model : 'АКБ'} (${fmt(need, 1)} кВт·год)` };
  };
  sh.addEventListener('input', run); sh.addEventListener('change', run); run();
  $('[data-save]', sh).onclick = () => askSave(last.sum);
  $('[data-pick]', sh).onclick = () => suggest({ type: 'bat', kwh: last.need, title: `АКБ на ${fmt(last.need, 1)} кВт·год` });
};
CALC.str = () => {
  const panels = allModels().filter(m => m.type === 'pv' && m.f.voc);
  const invs = allModels().filter(m => m.type === 'inv' && m.f.vmax && m.f.mpptMax);
  const sh = openSheet('Стрінги', `
    <div class="result"><div class="lbl">Панелей в одному стрінгу</div><div class="big" data-o="rng">—</div>
      <div class="sub"><div>Voc стрінга на морозі<b data-o="voc">—</b></div><div>Vmp стрінга в спеку<b data-o="vmp">—</b></div><div>Струм панелі / вхід MPPT<b data-o="cur">—</b></div><div>Оптимально<b data-o="opt" style="color:var(--lime-t)">—</b></div></div>
      <div class="formula" data-o="f"></div></div>
    <div class="field"><label>Панель</label>${sel(panels, 'longi-lr7-54hvb-485m', 'data-i="p"')}</div>
    <div class="field"><label>Інвертор</label>${sel(invs, 'deye-sun-8k-sg05lp1-eu', 'data-i="v"')}</div>
    <div class="row2">${numIn('Мін. температура повітря', 'data-i="tmin"', REGION.tMin, '°C')}${numIn('Макс. температура комірки', 'data-i="tmax"', REGION.tMaxCell, '°C')}</div>
    <div class="warnbox" style="font-size:13.5px">Voc і коефіцієнт беріть із таблички панелі, якщо модель позначена «звірити». Округлення — тільки вниз.</div>
    <div class="row2" style="margin-top:12px"><button class="btn" data-save>Зберегти</button><span></span></div>`);
  let last = {};
  const run = () => {
    const p = getModel($('[data-i="p"]', sh).value), v = getModel($('[data-i="v"]', sh).value);
    if (!p || !v) return;
    const tmin = num($('[data-i="tmin"]', sh).value), tmax = num($('[data-i="tmax"]', sh).value);
    const kv = (p.f.kVoc ?? -0.28) / 100, kvmp = (p.f.kPmax ?? -0.35) / 100;
    const vocC = p.f.voc * (1 + kv * (tmin - 25));
    const vmpH = (p.f.vmp || p.f.voc * 0.82) * (1 + kvmp * (tmax - 25));
    /* межа — менше з двох: макс. вхід інвертора і макс. напруга системи самої панелі (1000/1500 В) */
    const vlim = Math.min(v.f.vmax, p.f.vsys || Infinity), panelLim = vlim < v.f.vmax;
    const nmax = Math.floor(vlim / vocC), nmaxMppt = Math.floor(v.f.mpptMax / ((p.f.vmp || p.f.voc * .82) * (1 + kvmp * (tmin - 25))));
    const nmin = Math.ceil(Math.max(v.f.mpptMin || 0, v.f.vstart || 0) / vmpH);
    const ip = String(v.f.impp || '').split(/[+/]/).map(num).filter(isFinite);
    const iMppt = ip.length ? Math.min(...ip) : NaN;
    const ok = nmin <= nmax;
    $('[data-o="rng"]', sh).innerHTML = ok ? `${nmin}–${nmax}<small>шт.</small>` : `<span style="color:var(--red)">не підходить</span>`;
    $('[data-o="voc"]', sh).textContent = `${fmt(vocC, 2)} В × ${nmax} = ${fmt(vocC * nmax, 0)} В (≤ ${vlim}${panelLim ? ', межа панелі' : ''})`;
    $('[data-o="vmp"]', sh).textContent = `${fmt(vmpH, 2)} В на панель`;
    $('[data-o="cur"]', sh).innerHTML = isFinite(iMppt) ? `${p.f.imp || p.f.isc} А / ${iMppt} А ${(p.f.imp || p.f.isc) > iMppt ? '<span style="color:var(--warn)">— обмеження струму</span>' : '✓'}` : '—';
    const opt = Math.min(nmax, Math.max(nmin, nmaxMppt));
    $('[data-o="opt"]', sh).textContent = ok ? `${opt} шт. (Vmp у вікні MPPT ${v.f.mpptMin}–${v.f.mpptMax} В)` : '—';
    $('[data-o="f"]', sh).textContent = `Nmax = ⌊${vlim} ÷ (${p.f.voc} × (1 ${kv < 0 ? '−' : '+'} ${Math.abs(kv * 100)}% × (${tmin} − 25)))⌋ = ${nmax}. Nmin = ⌈max(MPPT від, старт) ÷ Vmp у спеку⌉ = ${nmin}. Струм вище за вхід MPPT інвертор просто обріже — це не аварія, але частина генерації втрачається.`;
    last = { sum: `${p.model}: ${nmin}–${nmax} у стрінгу на ${v.model}` };
  };
  sh.addEventListener('input', run); sh.addEventListener('change', run); run();
  $('[data-save]', sh).onclick = () => askSave(last.sum);
};
const STD = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150];
/* тривало допустимий струм, А (ПУЕ, табл. 1.3.4 мідь / 1.3.5 алюміній): одножильні в трубі — 2 (DC, 1 фаза) або 3 (3 фази) */
const AMP = { cu2: { 1.5: 19, 2.5: 27, 4: 38, 6: 46, 10: 70, 16: 85, 25: 115, 35: 135, 50: 175, 70: 215, 95: 260, 120: 300 }, cu3: { 1.5: 17, 2.5: 25, 4: 35, 6: 42, 10: 60, 16: 80, 25: 100, 35: 125, 50: 170, 70: 210, 95: 255, 120: 290 },
  al2: { 2.5: 20, 4: 28, 6: 36, 10: 50, 16: 60, 25: 85, 35: 100, 50: 140, 70: 175, 95: 215, 120: 245 }, al3: { 2.5: 19, 4: 28, 6: 32, 10: 47, 16: 60, 25: 80, 35: 95, 50: 130, 70: 165, 95: 200, 120: 220 } };
CALC.cab = () => {
  const sh = openSheet('Кабель', `
    <div class="result"><div class="lbl">Мінімальний переріз</div><div class="big" data-o="s">—</div>
      <div class="sub"><div>Падіння напруги<b data-o="du">—</b></div><div>Втрати потужності<b data-o="loss">—</b></div><div>За втратою напруги<b data-o="sd">—</b></div><div>За нагрівом (струм)<b data-o="sa">—</b></div></div>
      <div class="formula" data-o="f"></div></div>
    <div class="seg" data-kind><span class="pill"></span><button data-k="dc" class="on">DC (PV / АКБ)</button><button data-k="ac">AC 1 фаза</button><button data-k="ac3">AC 3 фази</button></div>
    <div class="row2">${numIn('Струм', 'data-i="i"', 14, 'А')}${numIn('Довжина в один бік', 'data-i="l"', 25, 'м')}</div>
    <div class="row2">${numIn('Напруга', 'data-i="u"', 400, 'В')}${numIn('Допустиме падіння', 'data-i="d"', 1.5, '%')}</div>
    <div class="field"><label>Матеріал</label><select data-i="mat"><option value="0.0175">Мідь</option><option value="0.028">Алюміній</option></select></div>
    <p class="mute" style="font-size:13px">Орієнтири: PV-кабель ≤ 1–1,5 %, АКБ ≤ 1 %, AC ≤ 3 %. Переріз перевіряється і за втратою напруги, і за нагрівом (допустимий струм для одножильних у трубі).</p>`);
  let kind = 'dc'; segPill($('[data-kind]', sh));
  $('[data-kind]', sh).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k; $$('[data-k]', sh).forEach(x => x.classList.toggle('on', x === b)); segPill($('[data-kind]', sh)); const u = $('[data-i="u"]', sh); u.value = kind === 'dc' ? 400 : kind === 'ac' ? 230 : 400; run(); };
  const run = () => {
    const g = k => num($(`[data-i="${k}"]`, sh).value);
    const I = g('i'), L = g('l'), U = g('u'), d = g('d') / 100, rho = num($('[data-i="mat"]', sh).value);
    const k = kind === 'ac3' ? Math.sqrt(3) : 2;
    const sReq = k * L * I * rho / (d * U);
    const tab = AMP[(rho > 0.02 ? 'al' : 'cu') + (kind === 'ac3' ? 3 : 2)];
    const sDrop = STD.find(x => x >= sReq), sAmp = STD.find(x => tab[x] && tab[x] >= I);
    const s = Math.max(sDrop || STD[STD.length - 1], sAmp || STD[STD.length - 1]);
    $('[data-o="sd"]', sh).textContent = sDrop ? `${fmt(sDrop, 1)} мм²` : 'більше 150 мм²';
    $('[data-o="sa"]', sh).innerHTML = sAmp ? `${fmt(sAmp, 1)} мм² (до ${tab[sAmp]} А)` : '<span style="color:var(--red)">понад 120 мм² — розділіть лінію</span>';
    const du = k * L * I * rho / s;
    $('[data-o="s"]', sh).innerHTML = `${fmt(s, 1)}<small>мм²</small>`;
    $('[data-o="du"]', sh).textContent = `${fmt(du, 2)} В (${fmt(du / U * 100, 2)} %)`;
    $('[data-o="loss"]', sh).textContent = `${fmt(du * I * (kind === 'ac3' ? Math.sqrt(3) : 1), 0)} Вт`;
    $('[data-o="f"]', sh).textContent = `S = ${kind === 'ac3' ? '√3' : '2'} × L × I × ρ ÷ (ΔU) = ${fmt(sReq, 2)} мм²; за допустимим струмом ${fmt(I, 1)} А — не менше ${sAmp || '120+'} мм². Беремо більше з двох → ${s} мм². Автомат — не більший за допустимий струм кабелю.`;
  };
  sh.addEventListener('input', run); sh.addEventListener('change', run); run();
};
const BRK1 = [[1000, 5, 1.5, 2.5], [2000, 10, 1.5, 2.5], [3500, 16, 2.5, 4], [4400, 20, 4, 6], [5500, 25, 4, 6], [7000, 32, 6, 10], [8800, 40, 10, 16], [11000, 50, 10, 16], [13800, 63, 16, 25]];
const BRK3 = [[5500, 10, 1.5, 2.5], [8500, 16, 2.5, 4], [11000, 20, 4, 6], [13000, 25, 4, 6], [17000, 32, 6, 10], [22000, 40, 10, 16], [27000, 50, 10, 16], [34000, 63, 16, 25], [43000, 80, 25, 35], [54000, 100, 35, 50]];
CALC.brk = () => {
  const sh = openSheet('Автомат і кабель', `
    <div class="result"><div class="lbl">Автомат</div><div class="big" data-o="a">—</div>
      <div class="sub"><div>Мідь<b data-o="cu">—</b></div><div>Алюміній<b data-o="al">—</b></div><div>Розрахунковий струм<b data-o="i">—</b></div><div>Клас<b>C — двигуни, B — світло</b></div></div></div>
    <div class="seg" data-ph><span class="pill"></span><button data-p="1" class="on">1 фаза</button><button data-p="3">3 фази</button></div>
    ${numIn('Потужність лінії', 'data-i="p"', 3500, 'Вт')}
    <p class="mute" style="font-size:13px">Таблиці з Модуля 1 курсу. Для 54 кВт у курсі вказано 30 мм² міді — тут підставлено найближчий стандартний 35 мм².</p>`);
  let ph = 1; segPill($('[data-ph]', sh));
  $('[data-ph]', sh).onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; ph = +b.dataset.p; $$('[data-p]', sh).forEach(x => x.classList.toggle('on', x === b)); segPill($('[data-ph]', sh)); run(); };
  const run = () => {
    const P = num($('[data-i="p"]', sh).value), T = ph === 1 ? BRK1 : BRK3;
    const r = T.find(x => x[0] >= P);
    const I = ph === 1 ? P / 230 : P / (Math.sqrt(3) * 400);
    $('[data-o="i"]', sh).textContent = fmt(I, 1) + ' А';
    if (!r) { $('[data-o="a"]', sh).innerHTML = '<span style="color:var(--warn)">поза таблицею</span>'; $('[data-o="cu"]', sh).textContent = $('[data-o="al"]', sh).textContent = '—'; return; }
    $('[data-o="a"]', sh).innerHTML = `${r[1]}<small>А</small>`;
    $('[data-o="cu"]', sh).textContent = r[2] + ' мм²'; $('[data-o="al"]', sh).textContent = r[3] + ' мм²';
  };
  sh.addEventListener('input', run); run();
};
CALC.row = () => {
  const sh = openSheet('Відстань між рядами', `
    <div class="result"><div class="lbl">Мінімальний крок між рядами</div><div class="big" data-o="pitch">—</div>
      <div class="sub"><div>Висота підйому<b data-o="h">—</b></div><div>Тінь (зазор між рядами)<b data-o="gap">—</b></div><div>Висота сонця опівдні<b data-o="sun">—</b></div></div>
      <div class="formula" data-o="f"></div></div>
    <div class="row2">${numIn('Довжина панелі по нахилу', 'data-i="l"', 1.8, 'м')}${numIn('Кут нахилу', 'data-i="b"', 35, '°')}</div>
    <div class="row2">${numIn('Широта', 'data-i="lat"', REGION.lat, '°')}<div class="field"><label>Без тіні до</label><select data-i="day"><option value="-23.44">22 грудня (найгірше)</option><option value="-20">кінець листопада / середина січня</option><option value="-11.5">початок лютого</option></select></div></div>
    <p class="mute" style="font-size:13px">Розрахунок на південь опівдні. Вранці й увечері тіні довші, тому на практиці додають 10–20 % запасу.</p>`);
  const run = () => {
    const g = k => num($(`[data-i="${k}"]`, sh).value);
    const L = g('l'), b = g('b') * Math.PI / 180, lat = g('lat'), dec = num($('[data-i="day"]', sh).value);
    const elev = 90 - lat + dec, h = L * Math.sin(b), gap = h / Math.tan(elev * Math.PI / 180), pitch = gap + L * Math.cos(b);
    $('[data-o="pitch"]', sh).innerHTML = elev > 0 ? `${fmt(pitch, 2)}<small>м</small>` : '—';
    $('[data-o="h"]', sh).textContent = fmt(h, 2) + ' м';
    $('[data-o="gap"]', sh).textContent = fmt(gap, 2) + ' м';
    $('[data-o="sun"]', sh).textContent = fmt(elev, 1) + '°';
    $('[data-o="f"]', sh).textContent = `Зазор = висота підйому ÷ tg(висоти сонця) — формула з Модуля 7. Крок = зазор + проєкція панелі (L × cos β).`;
  };
  sh.addEventListener('input', run); sh.addEventListener('change', run); run();
};
CALC.tilt = () => {
  const sh = openSheet('Кут нахилу', `
    <div class="result"><div class="lbl">Оптимум за рік</div><div class="big" data-o="y">—</div>
      <div class="sub"><div>Літо (квітень–вересень)<b data-o="s">—</b></div><div>Зима (жовтень–березень)<b data-o="w">—</b></div></div>
      <div class="formula">Правило з курсу: кут ≈ широта, влітку на 10–15° менше, взимку більше. Для України рекомендовано 25–35°; річний оптимум зазвичай трохи менший за широту. Точне значення для адреси — у PVGIS.</div></div>
    ${numIn('Широта', 'data-i="lat"', REGION.lat, '°')}
    <div class="links"><a href="${DOCS.pvgis.url}" target="_blank" rel="noopener">Відкрити PVGIS <span>сайт ↗</span></a></div>`);
  const run = () => {
    const lat = num($('[data-i="lat"]', sh).value);
    $('[data-o="y"]', sh).innerHTML = `${fmt(Math.round(lat * 0.76 + 3.1), 0)}°<small>південь</small>`;
    $('[data-o="s"]', sh).textContent = fmt(Math.max(10, lat - 15), 0) + '°';
    $('[data-o="w"]', sh).textContent = fmt(Math.min(70, lat + 10), 0) + '°';
  };
  sh.addEventListener('input', run); run();
};

/* ---------- підбір моделей ---------- */
function suggest(o) {
  const all = allModels().filter(m => m.type === o.type);
  let list = all.map(m => {
    const f = m.f; let ok = true, tight = [], score = 0;
    if (o.type === 'inv') {
      if (o.phase && m.phase !== o.phase) ok = false;
      if (o.acKw) { if (!f.acKw || f.acKw < o.acKw) ok = false; else { score = f.acKw / o.acKw; if (f.acKw < o.acKw * 1.1) tight.push('номінал впритул'); } }
      /* панелей може бути до 25 % більше за PV-вхід лише з позначкою; менше 80 % — не підходить */
      if (o.pvKw) { if (!f.pvKw || f.pvKw < o.pvKw * 0.8) ok = false; else { score = score || f.pvKw / o.pvKw; if (f.pvKw < o.pvKw) tight.push('панелей більше за PV-вхід'); else if (f.pvKw < o.pvKw * 1.1) tight.push('PV-вхід впритул'); } }
      if (o.peakKw && f.acKw && /1,5/.test(f.peak || '') && f.acKw * 1.5 < o.peakKw) tight.push('пік може не витягнути');
      if (o.peakKw && f.acKw && /2×/.test(f.peak || '') && f.acKw * 2 < o.peakKw) tight.push('пік може не витягнути');
    }
    if (o.type === 'bat') { if (!f.kwh) ok = false; else { const n = Math.ceil(o.kwh / f.kwh); m._n = n; score = n * f.kwh / o.kwh; } }
    return { m, ok, tight, score };
  }).filter(x => x.ok).sort((a, b) => a.score - b.score || (a.m.v === b.m.v ? 0 : a.m.v ? -1 : 1));
  const sh = openSheet(o.title || 'Підбір', `
    <p class="mute" style="font-size:13.5px;margin-top:0">${list.length ? `Знайдено ${list.length}. Зверху — з найменшим перебором. Позначте кружечком, щоб порівняти.` : 'Нічого не підходить — спробуйте змінити умови або додати модель у каталог.'}</p>
    <div class="mlist stagger">${list.slice(0, 20).map(x => mCard(x.m).replace('<div class="kpis">', `<div class="kpis">${x.m._n ? `<span class="badge lime">${x.m._n} шт.</span>` : ''}${x.tight.map(t => `<span class="badge warn">${t}</span>`).join('')}`)).join('')}</div>
    ${list.length > 1 ? '<button class="btn lime block" style="margin-top:12px" data-scmp>Порівняти вибрані</button>' : ''}`, { full: true });
  stagger(sh);
  const b = $('[data-scmp]', sh); if (b) b.onclick = () => openCompare();
}

/* ================= словник термінів ================= */
let GLOSS_ALL = null;
function glossAll() {
  if (GLOSS_ALL) return GLOSS_ALL;
  const deye = [];
  for (const [sid, st] of Object.entries(SETTINGS)) for (const g of st.groups) for (const p of g.items)
    deye.push({ t: p.p, a: `${g.g} · ${g.ua}`, d: p.ua + (p.val ? ` Типово: ${p.val}.` : ''), g: 'menu', b: 'Deye', param: `${sid}|${p.p}` });
  return GLOSS_ALL = [...GLOSS, ...deye].sort((x, y) => x.t.localeCompare(y.t, 'uk', { sensitivity: 'base' }));
}
const glossText = x => `${x.t} ${x.a || ''} ${x.d} ${x.b || ''}`.toLowerCase();
function findGloss(q) {
  const s = q.trim().toLowerCase(); if (!s) return [];
  const all = glossAll(), top = all.filter(x => x.t.toLowerCase().startsWith(s) || (x.a || '').toLowerCase().startsWith(s));
  return [...top, ...all.filter(x => !top.includes(x) && glossText(x).includes(s))];
}
function glossItem(x) {
  const go = (x.param ? `<button class="btn" data-param="${esc(x.param)}">⚙️ У гайді налаштувань</button>` : '') + (x.go || []).map(([t, k, key]) => `<button class="btn" data-${k}="${esc(key)}">${k === 'calc' ? '🧮' : k === 'code' ? '⚠️' : '→'} ${esc(t)}</button>`).join('');
  return `<div class="gl"><div class="gt"><b>${esc(x.t)}</b>${x.b ? `<span class="badge">${esc(x.b)}</span>` : ''}</div>${x.a ? `<div class="ga">${esc(x.a)}</div>` : ''}<div class="gd">${esc(x.d)}</div>${go ? `<div class="golinks">${go}</div>` : ''}</div>`;
}
function openGloss(q0 = '') {
  let grp = 'all';
  const sh = openSheet('Словник термінів', `<p class="mute" style="font-size:13.5px;margin-top:0">Що означає слово з екрана інвертора, мануала чи додатка. Вводьте частину слова англійською або українською.</p>
    <div class="search" style="margin-bottom:10px">${ICON.search}<input type="search" data-gq placeholder="SOC, MPPT, Zero Export…" value="${esc(q0)}"></div>
    <div class="chips" data-gg style="flex-wrap:wrap;overflow:visible;margin-bottom:10px">${GLOSS_GROUPS.map(([id, n]) => `<button class="chip ${id === 'all' ? 'on' : ''}" data-g="${id}">${n}</button>`).join('')}</div>
    <div data-gl></div>`, { full: true });
  const draw = () => {
    const q = $('[data-gq]', sh).value;
    let list = q.trim() ? findGloss(q) : glossAll();
    if (grp !== 'all') list = list.filter(x => x.g === grp);
    $('[data-gl]', sh).innerHTML = list.length ? `<div class="mute" style="font-size:12.5px;margin:0 2px 6px">Термінів: ${list.length}</div>${list.map(glossItem).join('')}`
      : '<div class="empty">Такого терміна ще немає.<br>Спробуйте інше написання або загальний пошук на головній.</div>';
  };
  $('[data-gq]', sh).addEventListener('input', draw);
  $('[data-gg]', sh).onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; grp = b.dataset.g; $$('[data-gg] .chip', sh).forEach(c => c.classList.toggle('on', c === b)); draw(); };
  draw();
}

/* ================= довідник ================= */
let rSec = 'tbl', rCat = 'all', rQ = '', rFav = false;
function md(src) {
  const lines = src.split('\n'); let out = '', tbl = null, ul = false;
  const flush = () => { if (tbl) { out += `<div class="tw"><table class="${tbl.some(r => r.some(c => c.length > 26)) ? 'wrap' : ''}"><thead><tr>${tbl[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${tbl.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; tbl = null; } if (ul) { out += '</ul>'; ul = false; } };
  for (const l of lines) {
    if (l.startsWith('|')) { if (ul) { out += '</ul>'; ul = false; } (tbl = tbl || []).push(l.split('|').slice(1, -1).map(s => s.trim())); continue; }
    if (tbl) flush();
    if (l.startsWith('- ')) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${esc(l.slice(2))}</li>`; continue; }
    if (ul) { out += '</ul>'; ul = false; }
    if (l.startsWith('! ')) out += `<div class="imp">${esc(l.slice(2))}</div>`; else if (l.trim()) out += `<p>${esc(l)}</p>`;
  }
  flush(); return out;
}
function refText(r) { return (r.t + ' ' + r.tags + ' ' + (r.k || []).join(' ') + ' ' + (r.b || '')).toLowerCase(); }
const refIco = r => (REF_SECS.find(s => s.id === r.sec) || REF_CATS.find(c => c.id === r.cat) || {}).ico || '•';
function liveHTML(k) {
  const L = LIVE[k];
  return `<div class="live" data-livebox="${k}"><div class="field" style="margin:0 0 6px"><label>${esc(L.label)}</label><input type="text" inputmode="decimal" placeholder="${esc(L.ph)}" data-live="${k}"></div><div class="live-msg" data-livemsg></div>
    <div class="tw"><table><thead><tr>${L.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${L.rows.map(r => `<tr>${r.map((c, i) => `<td>${esc(i === 0 ? String(c).replace('.', ',') : c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}
function liveUpd(inp) {
  const box = inp.closest('[data-livebox]'), L = LIVE[box.dataset.livebox], v = parseFloat(String(inp.value).replace(',', '.'));
  const trs = $$('tbody tr', box), msg = $('[data-livemsg]', box);
  trs.forEach(tr => tr.classList.remove('hit'));
  if (!(v > 0)) { msg.innerHTML = ''; return; }
  const i = L.rows.findIndex(r => r[0] >= v);
  if (i < 0) { msg.innerHTML = '<span class="bad">Більше за таблицю — рахуйте окремо (калькулятор «Кабель»).</span>'; return; }
  trs[i].classList.add('hit'); const r = L.rows[i];
  msg.innerHTML = `Автомат <b>${esc(r[1])}</b> · мідь <b>${esc(r[2])} мм²</b> · алюміній <b>${esc(r[3])} мм²</b>`;
}
function refCard(r, open) {
  const fav = S.fav.includes('r:' + r.id), nq = (r.qs || []).length;
  const kb = r.k ? `<div class="kbox"><div class="kt">Коротко</div><ul>${r.k.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const sv = r.svg ? `<div class="svgw" data-szoom>${SCHEMES[r.svg]}</div><div class="mute" style="font-size:12px;margin:-2px 2px 10px">Торкніться схеми, щоб збільшити, і гортайте вбік.</div>` : '';
  const lv = r.live ? liveHTML(r.live) : '';
  const openMore = ['tbl', 'frm', 'app'].includes(r.sec);
  const body = r.b ? (r.k ? `<details class="more"${openMore ? ' open' : ''}><summary>Детальніше</summary>${md(r.b)}</details>` : md(r.b)) : '';
  const go = r.go ? `<div class="golinks">${r.go.map(([t, kind, key]) => `<button class="btn" data-${kind}="${esc(key)}">${kind === 'calc' ? '🧮' : kind === 'code' ? '⚠️' : '→'} ${esc(t)}</button>`).join('')}</div>` : '';
  return `<div class="acc rcard ${open ? 'open' : ''}" data-rid="${r.id}"><button class="rh" data-acc><span class="ri">${refIco(r)}</span><span class="rt">${esc(r.t)}<small>${esc(r.src)}${nq ? ` · питань: ${nq}` : ''}</small></span>${ICON.chev}</button>
    <div class="ab"><div><div class="rbody">${kb}${sv}${lv}${body}${go}<div style="display:flex;justify-content:flex-end"><button class="star ${fav ? 'on' : ''}" data-fav="r:${r.id}" aria-label="В обране">${ICON.star}</button></div></div></div></div></div>`;
}
render.ref = () => {
  const v = $('#v-ref');
  const pool = quizPool(), nQ = pool.length, fresh = pool.filter(x => !S.quiz[x.id]).length, due = pool.filter(x => !S.quiz[x.id] || S.quiz[x.id].next <= Date.now()).length;
  v.innerHTML = `<button class="backbar" data-gohome>← Головна</button><h1 class="h-title">Довідник</h1>
    <div class="search" style="margin-bottom:12px">${ICON.search}<input type="search" id="rq" placeholder="Пошук: автомат, F58, логер…" value="${esc(rQ)}"></div>
    <button class="glbtn" data-gloss=""><span>🔤</span><span><b>Словник термінів</b><small>Що означає SOC, MPPT, EPS, Zero Export…</small></span></button>
    <div class="rsecs" id="rsecs">${REF_SECS.map(s => `<button class="rsec ${rSec === s.id && !rFav ? 'on' : ''}" data-rs="${s.id}"><span class="ico">${s.ico}</span><b>${esc(s.name)}</b><small>${esc(s.sub)}</small></button>`).join('')}</div>
    <div class="chips" id="rextra" style="margin-top:10px"><button class="chip ${rFav ? 'on' : ''}" data-rfav>★ Обране</button><button class="chip" data-docs>📄 Документація виробників</button></div>
    <div class="chips" id="rcats" style="margin-top:8px"></div>
    <div id="rlist" style="margin-top:8px"></div>
    <div class="card" style="margin-top:18px"><div style="display:flex;gap:12px;align-items:center"><span style="font-size:28px">🎯</span><div style="flex:1;min-width:0"><b>Тренування</b><div class="mute" style="font-size:13.5px">${nQ} ${plural(nQ, 'питання', 'питання', 'питань')} з курсу і практики. ${fresh ? `Нових: ${fresh}.` : due ? `На повторення: ${due}.` : 'Усе повторено.'}</div></div><button class="btn lime" data-quiz>Почати</button></div><div class="prog" style="margin-top:10px"><i style="width:${nQ ? Math.round((nQ - due) / nQ * 100) : 0}%"></i></div></div>`;
  const catIdx = r => REF_CATS.findIndex(c => c.id === r.cat);
  const draw = () => {
    const q = rQ.trim().toLowerCase(), cats = $('#rcats');
    cats.innerHTML = rSec === 'course' && !q && !rFav ? `<button class="chip ${rCat === 'all' ? 'on' : ''}" data-rc="all">Усі теми</button>${REF_CATS.filter(c => !c.x).map(c => `<button class="chip ${rCat === c.id ? 'on' : ''}" data-rc="${c.id}">${c.ico} ${esc(c.name)}</button>`).join('')}` : '';
    cats.style.display = cats.innerHTML ? '' : 'none';
    let list;
    if (q) list = REF.filter(r => refText(r).includes(q));
    else if (rFav) list = REF.filter(r => S.fav.includes('r:' + r.id));
    else if (rSec === 'course') list = REF.filter(r => r.cat !== 'app' && (rCat === 'all' || r.cat === rCat)).sort((a, b) => catIdx(a) - catIdx(b));
    else list = REF.filter(r => r.sec === rSec);
    $('#rlist').innerHTML = (q ? `<div class="mute" style="font-size:13px;margin:4px 2px 8px">Знайдено: ${list.length}</div>` : '') + `<div class="stagger">${list.map(r => refCard(r, list.length === 1)).join('') || '<div class="empty">Нічого не знайдено</div>'}</div>`;
    stagger($('#rlist'));
  };
  draw();
  $('#rq').oninput = e => { rQ = e.target.value; draw(); };
  $('#rsecs').onclick = e => {
    const b = e.target.closest('[data-rs]'); if (!b) return;
    rSec = b.dataset.rs; rFav = false; rCat = 'all'; rQ = ''; $('#rq').value = '';
    $$('#rsecs .rsec').forEach(x => x.classList.toggle('on', x === b)); $('[data-rfav]', v).classList.remove('on');
    draw();
  };
  $('#rextra').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.docs !== undefined) return openDocs();
    rFav = !rFav; b.classList.toggle('on', rFav); $$('#rsecs .rsec').forEach(x => x.classList.toggle('on', !rFav && x.dataset.rs === rSec)); draw();
  };
  $('#rcats').onclick = e => { const b = e.target.closest('[data-rc]'); if (!b) return; rCat = b.dataset.rc; draw(); };
  $('[data-quiz]', v).onclick = quiz;
};
function openRef(id) {
  const r = REF.find(x => x.id === id); if (!r) return;
  openSheet(r.t, refCard(r, true).replace('class="acc rcard open"', 'class="acc rcard open" style="border:0;background:none"'), { full: !!(r.svg || r.live) });
}
function openDocs() {
  openSheet('Документація виробників', `<p class="mute" style="font-size:13.5px;margin-top:0">Офіційні сайти і центри завантажень. Даташити й мануали конкретних серій — у картках моделей.</p>
    <div class="links">${Object.values(DOCS).map(d => `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.name)}<span>${d.app && d.app !== '—' ? esc(d.app) + ' · ' : ''}↗</span></a>`).join('')}
    ${SERIES.filter(s => s.ds || s.man).map(s => `${s.ds ? `<a href="${esc(s.ds)}" target="_blank" rel="noopener">${esc(brandName(s.brand) + ' ' + s.name)} — даташит<span>PDF ↗</span></a>` : ''}${s.man ? `<a href="${esc(s.man)}" target="_blank" rel="noopener">${esc(brandName(s.brand) + ' ' + s.name)} — мануал<span>PDF ↗</span></a>` : ''}`).join('')}</div>`, { full: true });
}
const DAY = 864e5, GAP = [0, 0, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY];
/* чесне перемішування (Fisher–Yates). Старе sort(() => Math.random() - .5) на малих масивах лишало перший варіант першим — звідси «завжди А». */
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const qHash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
let QPOOL = null;
const quizPool = () => QPOOL || (QPOOL = [
  ...REF.flatMap(r => (r.qs || []).map((q, n) => ({ r, q, id: r.id + '#' + n }))),
  ...QUIZ.map(q => ({ r: REF.find(x => x.id === q.r) || { id: q.r, t: '', cat: 'pro' }, q, id: 'q#' + qHash(q.q) }))
]);
let quizCat = 'all';
function quiz() {
  for (const k in S.quiz) if (!k.includes('#')) delete S.quiz[k];
  const pool = quizPool(), now = Date.now();
  const cats = REF_CATS.filter(c => !c.x || pool.some(x => x.r.cat === c.id));
  const stat = list => ({ n: list.length, fresh: list.filter(x => !S.quiz[x.id]).length, due: list.filter(x => S.quiz[x.id] && S.quiz[x.id].next <= now).length });
  const sh = openSheet('Тренування', '<div data-qs></div>', { full: true });
  const drawStart = () => {
    const list = pool.filter(x => quizCat === 'all' || x.r.cat === quizCat), st = stat(list);
    $('[data-qs]', sh).innerHTML = `<p class="mute" style="font-size:14px;margin-top:0">У підбірку потрапляють: третина — де ви помилилися, далі нові, далі ті, що пора повторити. Порядок і місце правильної відповіді щоразу випадкові.</p>
      <div class="flab">Тема</div><div class="chips wrap" data-qc><button class="chip ${quizCat === 'all' ? 'on' : ''}" data-c="all">Усі теми</button>${cats.map(c => `<button class="chip ${quizCat === c.id ? 'on' : ''}" data-c="${c.id}">${c.ico} ${esc(c.name)}</button>`).join('')}</div>
      <div class="qstat"><div><b>${st.n}</b><small>${plural(st.n, 'питання', 'питання', 'питань')}</small></div><div><b>${st.fresh}</b><small>${plural(st.fresh, 'нове', 'нових', 'нових')}</small></div><div><b>${st.due}</b><small>на повтор</small></div></div>
      <div class="row2"><button class="btn lime" data-go="10">10 питань</button><button class="btn" data-go="25">25 питань</button></div>`;
    $('[data-qc]', sh).onclick = e => { const b = e.target.closest('[data-c]'); if (b) { quizCat = b.dataset.c; drawStart(); } };
    $$('[data-go]', sh).forEach(b => b.onclick = () => run(list, +b.dataset.go));
  };
  const run = (list, n) => {
    const fresh = shuffle(list.filter(x => !S.quiz[x.id])), wrong = shuffle(list.filter(x => S.quiz[x.id] && S.quiz[x.id].box <= 1 && S.quiz[x.id].next <= now)),
      due = shuffle(list.filter(x => S.quiz[x.id] && S.quiz[x.id].box > 1 && S.quiz[x.id].next <= now)),
      rest = shuffle(list.filter(x => S.quiz[x.id] && S.quiz[x.id].next > now)).sort((a, b) => S.quiz[a.id].box - S.quiz[b.id].box);
    const qs = [...wrong.slice(0, Math.ceil(n / 3)), ...fresh, ...due, ...wrong.slice(Math.ceil(n / 3)), ...rest].slice(0, n);
    $('[data-qs]', sh).innerHTML = '<div data-qb></div>';
    play(sh, shuffle(qs));
  };
  drawStart();
}
function play(sh, qs) {
  let i = 0, right = 0;
  const step = () => {
    const box = $('[data-qb]', sh);
    if (i >= qs.length) { box.innerHTML = `<div class="result" style="text-align:center"><div class="lbl">Результат</div><div class="big">${right}/${qs.length}</div><p class="mute">${right === qs.length ? 'Ідеально.' : 'Помилкові питання повернуться раніше.'}</p></div><button class="btn lime block" data-close>Готово</button>`; render.ref(); return; }
    const { r, q, id } = qs[i], order = shuffle(q.a.map((t, k) => k));
    box.innerHTML = `<div class="mute" style="font-size:13px;font-weight:700">Питання ${i + 1} з ${qs.length} · ${esc(r.t)}</div><div class="prog"><i style="width:${i / qs.length * 100}%"></i></div>
      <div class="quiz-q">${esc(q.q)}</div>${order.map((k, n) => `<button class="quiz-opt" data-k="${k}"><span class="ql">${'АБВГД'[n]}</span>${esc(q.a[k])}</button>`).join('')}<div data-after></div>`;
    box.style.animation = 'none'; box.offsetHeight; box.style.animation = 'viewIn .35s';
    box.onclick = e => {
      const b = e.target.closest('.quiz-opt'); if (!b || box.dataset.done === '1') return;
      box.dataset.done = '1';
      const good = +b.dataset.k === q.ok; if (good) right++;
      $$('.quiz-opt', box).forEach(x => { if (+x.dataset.k === q.ok) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      const st = S.quiz[id] || { box: 0 }; st.box = good ? Math.min(6, st.box + 1) : 1; st.next = Date.now() + GAP[st.box]; S.quiz[id] = st; save();
      $('[data-after]', box).innerHTML = `<div class="note" style="margin-top:10px"><b>${good ? '✓ Правильно' : '✗ Неправильно'}</b>${q.e ? `<div style="font-size:14.5px;margin-top:4px">${esc(q.e)}</div>` : ''}<button class="btn" style="margin-top:8px;min-height:38px;font-size:14px" data-ref="${r.id}">→ Відкрити тему</button></div><button class="btn lime block" style="margin-top:10px" data-next>${i + 1 < qs.length ? 'Далі' : 'Завершити'}</button>`;
      $('[data-next]', box).onclick = ev => { ev.stopPropagation(); i++; box.dataset.done = ''; step(); };
    };
  };
  step();
}

/* ================= синхронізація ================= */
let downloads = null;
function payload(full) {
  const d = { app: 'EkoKlimat SUN', kind: full ? 'full' : 'sync', v: 1, date: new Date().toISOString(), models: S.models, hidden: S.hidden, compat: S.compat, brands: S.brands || {}, photos: {} };
  for (const [k, v] of photos) d.photos[k] = v;
  Object.assign(d, { clients: S.clients, price: S.price, rems: S.rems });
  if (full) Object.assign(d, { firm: S.firm, notes: S.notes, codeNotes: S.codeNotes, fav: S.fav, quiz: S.quiz, calcs: S.calcs, recipes: S.recipes });
  return d;
}
async function exportFile(full) {
  const txt = JSON.stringify(payload(full));
  const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const name = `EkoKlimat-SUN-${full ? 'kopiya' : 'sync'}-${stamp}.json`;
  if (downloads) {
    try { await downloads.save({ filename: name, data: new Blob([txt], { type: 'application/json' }) }); toast('Файл збережено'); return; } catch (e) { if (e && /declin|cancel|abort/i.test(String(e.code || e.message))) { toast('Скасовано'); return; } }
  }
  const sh = openSheet('Скопіюйте дані', `<p class="mute" style="font-size:13.5px;margin-top:0">Завантаження файлів тут недоступне. Скопіюйте текст і вставте його на іншому пристрої через «Імпорт» → «Вставити текст».</p><textarea readonly style="min-height:200px;font-size:12px">${esc(txt)}</textarea><button class="btn lime block" style="margin-top:10px" data-copy>Копіювати</button>`);
  $('[data-copy]', sh).onclick = async () => { try { await navigator.clipboard.writeText(txt); toast('Скопійовано'); } catch (e) { $('textarea', sh).select(); toast('Виділіть і скопіюйте вручну'); } };
}
function importData(txt) {
  let d; try { d = JSON.parse(txt); } catch (e) { toast('Файл не схожий на дані EkoKlimat SUN'); return; }
  if (!d || d.app !== 'EkoKlimat SUN') { toast('Файл не схожий на дані EkoKlimat SUN'); return; }
  let nm = 0;
  for (const [id, m] of Object.entries(d.models || {})) { if (!S.models[id]) nm++; S.models[id] = m; }
  S.hidden = [...new Set([...S.hidden, ...(d.hidden || [])])];
  const ck = c => [c.inv, c.bat, c.st].join('|'); const have = new Set(S.compat.map(ck));
  for (const c of d.compat || []) if (!have.has(ck(c))) S.compat.push(c);
  S.brands = Object.assign(S.brands || {}, d.brands || {});
  for (const [k, v] of Object.entries(d.photos || {})) if (typeof v === 'string' && v.startsWith('data:image/')) idbPut(k, v);
  mergeClients(d);
  if (d.kind === 'full') { if (d.firm) S.firm = Object.assign({}, d.firm, S.firm); Object.assign(S.notes, d.notes || {}); Object.assign(S.codeNotes, d.codeNotes || {}); S.fav = [...new Set([...S.fav, ...(d.fav || [])])]; Object.assign(S.quiz, d.quiz || {}); S.calcs = [...S.calcs, ...(d.calcs || [])].slice(-30); Object.assign(S.recipes, d.recipes || {}); }
  save(); while (stack.length) closeSheet(); render[cur](); toast(`Імпортовано. Нових позицій: ${nm}`);
}
function openImport() {
  const sh = openSheet('Імпорт', `<p class="mute" style="font-size:13.5px;margin-top:0">Дані з файлу додаються до наявних, нічого не стирається. Однакові позиції оновлюються.</p>
    <button class="btn lime block" data-file>Вибрати файл .json</button>
    <div class="sec"><h3>Або вставте текст</h3></div><textarea data-paste placeholder='{"app":"EkoKlimat SUN", …}' style="min-height:120px;font-size:12px"></textarea><button class="btn block" style="margin-top:8px" data-ptxt>Імпортувати текст</button>`);
  $('[data-file]', sh).onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => importData(r.result); r.readAsText(f); }; i.click(); };
  $('[data-ptxt]', sh).onclick = () => importData($('[data-paste]', sh).value);
}
function openMenu() {
  const hid = S.hidden.length;
  const sh = openSheet('Меню', `
    <button class="menu-item gd-mi" data-guide><span class="ci">📖</span><span><b>Як користуватися</b><small>Що є в застосунку і як цим користуватися — простими словами</small></span></button>
    <button class="menu-item" data-firm><span class="ci">${ICON.edit}</span><span><b>Шапка кошторису</b><small>Назва і телефон у PDF / Word</small></span></button>
    <div class="sec"><h3>Синхронізація між пристроями</h3></div>
    <button class="menu-item" data-ex="sync"><span class="ci">${ICON.save}</span><span><b>Експорт для синхронізації</b><small>Ваші позиції, фото, сумісність. Без особистих нотаток.</small></span></button>
    <button class="menu-item" data-ex="full"><span class="ci">${ICON.sync}</span><span><b>Повна копія</b><small>Усе, разом з нотатками і прогресом — для свого пристрою.</small></span></button>
    <button class="menu-item" data-im><span class="ci">${ICON.load}</span><span><b>Імпорт</b><small>Додати дані з файлу іншого пристрою</small></span></button>
    <div class="sec"><h3>Інше</h3></div>
    <button class="menu-item" data-docs><span class="ci">${ICON.link}</span><span><b>Документація виробників</b><small>Сайти брендів, даташити, мануали</small></span></button>
    ${hid ? `<button class="menu-item" data-unhide><span class="ci">${ICON.edit}</span><span><b>Сховані позиції (${hid})</b><small>Повернути в каталог</small></span></button>` : ''}
    <button class="menu-item" data-about><span class="ci">${ICON.info}</span><span><b>Про застосунок</b><small>Джерела даних, версія</small></span></button>`);
  $('[data-guide]', sh).onclick = () => { closeSheet(); setTimeout(openGuide, 200); };
  $$('[data-ex]', sh).forEach(b => b.onclick = () => exportFile(b.dataset.ex === 'full'));
  $('[data-im]', sh).onclick = openImport;
  $('[data-docs]', sh).onclick = openDocs;
  const uh = $('[data-unhide]', sh); if (uh) uh.onclick = () => { S.hidden = []; save(); closeSheet(); render[cur](); toast('Усі позиції повернуто'); };
  $('[data-about]', sh).onclick = () => openSheet('EkoKlimat PRO', `<p>Робочий інструмент <b>EkoKlimatPRO</b>. <b>SUN</b> — сонячні станції: каталог, підбір системи і порівняння, розрахунки, коди помилок, гайд по налаштуваннях, довідник з курсу. <b>WIND</b> — кондиціонери: коди помилок, моделі, розрахунки, міні-довідник. <b>Клієнти</b> — кошториси, прайс, нагадування, фото.</p>
    <div class="note" style="font-size:13.5px">Позиції з позначкою «✓ за даташитом» звірені з офіційними даташитами виробників (грудень 2026). «Звірити» — дані орієнтовні або неповні, перед розрахунком перевірте табличку чи даташит.</div>
    <p class="mute" style="font-size:13.5px">Коди помилок — з таблиць офіційних мануалів (джерело вказане в кожному наборі). Генерація для регіону — орієнтовна. Дані зберігаються лише на цьому пристрої; для перенесення використовуйте експорт.</p><p class="mute" style="font-size:12.5px">Версія ${GUIDE_VER + 1}.0</p>`);
}

/* ================= загальні обробники ================= */
document.addEventListener('click', e => {
  const t = e.target;
  const zm = t.closest('[data-szoom]'); if (zm) { zm.classList.toggle('zoom'); return; }
  const acc = t.closest('[data-acc]'); if (acc) { acc.parentElement.classList.toggle('open'); return; }
  const cmp = t.closest('[data-cmp]'); if (cmp) { e.stopPropagation(); toggleCompare(cmp.dataset.cmp); return; }
  const fav = t.closest('[data-fav]'); if (fav) { const k = fav.dataset.fav, i = S.fav.indexOf(k); if (i >= 0) S.fav.splice(i, 1); else S.fav.push(k); save(); $$(`[data-fav="${CSS.escape(k)}"]`).forEach(x => x.classList.toggle('on', i < 0)); toast(i < 0 ? 'Додано в обране' : 'Прибрано з обраного'); return; }
  const mc = t.closest('[data-m]'); if (mc) { openModel(mc.dataset.m); return; }
  const cd = t.closest('[data-code]'); if (cd) { const [sid, c] = cd.dataset.code.split('|'); openCodes(sid, c); return; }
  const pr = t.closest('[data-param]'); if (pr) { const [sid] = pr.dataset.param.split('|'); const sh = openSheet(SETTINGS[sid].name, settingsHTML(sid), { full: true }); const nm = pr.dataset.param.split('|')[1]; setTimeout(() => { const el = $(`[data-pname="${CSS.escape(nm)}"]`, sh); if (el) { el.closest('.acc').classList.add('open'); setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 350); el.style.background = 'color-mix(in srgb,var(--lime) 14%,transparent)'; } }, 300); return; }
  const gl = t.closest('[data-gloss]'); if (gl) { openGloss(gl.dataset.gloss); return; }
  const rf = t.closest('[data-ref]'); if (rf) { openRef(rf.dataset.ref); return; }
  const cl = t.closest('[data-calc]'); if (cl) { CALC[cl.dataset.calc](); return; }
  const cdel = t.closest('[data-calcdel]'); if (cdel) { S.calcs.splice(+cdel.dataset.calcdel, 1); save(); render.calc(); return; }
  const ac = t.closest('[data-addcompat]'); if (ac) { const msh = top(); addCompat(getModel(msh.dataset.model)); return; }
});
document.addEventListener('change', e => {
  const rs = e.target.closest('[data-rstep]'); if (rs) { const [k, i] = rs.dataset.rstep.split('|'); const arr = S.recipes[k] = S.recipes[k] || []; const n = +i, at = arr.indexOf(n); if (rs.checked && at < 0) arr.push(n); if (!rs.checked && at >= 0) arr.splice(at, 1); save(); const c = rs.closest('.acc').querySelector('.code'); if (c) c.textContent = `✓ ${arr.length}/${rs.closest('ul').children.length}`; }
});
document.addEventListener('input', e => {
  const lv = e.target.closest('[data-live]'); if (lv) liveUpd(lv);
  const n = e.target.closest('[data-mnote]'); if (n) { S.notes[n.dataset.mnote] = n.value; if (!n.value) delete S.notes[n.dataset.mnote]; save(); }
  const c = e.target.closest('[data-cnote]'); if (c) { S.codeNotes[c.dataset.cnote] = c.value; if (!c.value) delete S.codeNotes[c.dataset.cnote]; save(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) closeSheet(); if (e.key === 'Enter' && e.target.matches('.mcard')) e.target.click(); });
$('#scrim').onclick = () => closeSheet();
$$('nav.bottom button').forEach(b => b.onclick = () => go(b.dataset.v));
$('#fab').onclick = () => cur === 'cli' ? cliFab() : editModel(null);
$('#cmpGo').onclick = () => openCompare();
$('#cmpClr').onclick = () => { S.compare = []; save(); $$('.mcard.sel').forEach(x => x.classList.remove('sel')); updCmpBar(); };
$('#menuBtn').onclick = openMenu;
function applyTheme() {
  document.body.classList.toggle('light', S.theme === 'light');
  $('#themeBtn').innerHTML = S.theme === 'light'
    ? '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
    : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg>';
  $('#themeBtn').setAttribute('aria-label', S.theme === 'light' ? 'Нічна тема' : 'Денна тема');
  document.body.classList.toggle('wind', S.dept === 'wind');
  const mc = $('meta[name=theme-color]'); if (mc) mc.content = S.dept === 'wind' ? (S.theme === 'light' ? '#f0f4f8' : '#0b1017') : (S.theme === 'light' ? '#f7f5ef' : '#0e1013');
}
/* плавна зміна теми/відділу: знімок старого екрана, новий проявляється колом від кнопки — рахує відеочип, без фризів */
function morph(el, fn) {
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: 0, width: 0, height: 0 };
  const de = document.documentElement;
  de.style.setProperty('--vx', Math.round(r.left + r.width / 2) + 'px'); de.style.setProperty('--vy', Math.round(r.top + r.height / 2) + 'px');
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) { fn(); return false; }
  document.startViewTransition(fn); return true;
}
$('#themeBtn').onclick = e => morph(e.currentTarget, () => { S.theme = S.theme === 'light' ? 'dark' : 'light'; save(); applyTheme(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS.includes(h) && h !== cur) go(h, false); });

/* ================= сонце (SVG) ================= */
function sunSVG() {
  let rays = '';
  for (let i = 0; i < 16; i++) rays += `<path d="M100 3 L107.5 31 L92.5 31 Z" transform="rotate(${i * 22.5} 100 100)"/>`;
  return `<g fill="#ffb020">${rays}</g><circle class="core" cx="100" cy="100" r="66" fill="#ffc24a"/>`;
}
