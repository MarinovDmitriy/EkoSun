/* ================= WIND: кондиціонери ================= */
function fanSVG(c1 = '#5ab8ff', c2 = '#2f7de0') {
  const blade = 'M50 50 C44 38 37 22 47 10 C57 -1 74 9 68 24 C64 34 57 43 50 50 Z';
  return `<circle cx="50" cy="50" r="46" fill="none" stroke="${c1}" stroke-opacity=".28" stroke-width="3"/>
    <g fill="${c1}">${[0, 120, 240].map(a => `<path d="${blade}" transform="rotate(${a} 50 50)"/>`).join('')}</g>
    <circle cx="50" cy="50" r="10" fill="${c2}"/><circle cx="50" cy="50" r="4.2" fill="#e8f5ff"/>`;
}
/* набори кодів кондиціонерів живуть у CODE_SETS з dept: 'wind' */
for (const [id, set] of Object.entries(W_CODES)) CODE_SETS[id] = Object.assign({ dept: 'wind' }, set);
const wSets = b => Object.keys(CODE_SETS).filter(id => CODE_SETS[id].dept === 'wind' && CODE_SETS[id].brand === b);
const wBrandName = b => (W_BRANDS.find(x => x[0] === b) || ['', b])[1];
const wModels = () => W_SERIES.flatMap(s => s.models.map(m => Object.assign({ sid: s.id, brand: s.brand, series: s.name, wid: s.id + ':' + m.model }, m)));
const wModel = wid => wModels().find(m => m.wid === wid);
/* фото: серія -> IMGS (спільний масив фото), моделі «w:<wid>» -> IMG_OF; своє фото користувача має перевагу */
PH.wind = `<svg viewBox="0 0 100 100">${fanSVG()}</svg>`;
{ const at = {}; for (const sid in W_IMG) { at[sid] = IMGS.length; IMGS.push(W_IMG[sid]); } for (const m of wModels()) if (at[m.sid] != null) IMG_OF['w:' + m.wid] = at[m.sid]; }
function wPhotoModel(id) { const m = wModel(id.slice(2)); if (!m) return null; const s = W_SERIES.find(x => x.id === m.sid) || {}; return { id, _w: true, type: 'wind', model: `${wBrandName(m.brand)} ${m.series} ${m.size}`, src: s.src ? (/\.pdf/i.test(s.src) ? 'каталог виробника (PDF)' : s.src.replace(/^https?:\/\//, '').split('/')[0]) : '' }; }
const wThumb = m => thumb(wPhotoModel('w:' + m.wid));

const W_QUICK = [
  ['codes', 'Усі коди помилок', QI('<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/>')],
  ['power', 'Потужність за площею', QI('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M9 19v-9"/>')],
  ['charge', 'Дозаправка фреону', QI('<path d="M9 3h6v4H9zM8 7h8l1 4v9a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-9z"/><path d="M10 14h4"/>')],
  ['pipes', 'Траси і труби', QI('<path d="M3 8h10a4 4 0 0 1 4 4v9M3 14h6a2 2 0 0 1 2 2v5"/>')],
  ['brk', 'Автомат і кабель', QI('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 7v5M10 12h4"/>')],
  ['rem', 'Нагадування', QI('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>')],
  ['docs', 'Сайти виробників', QI('<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>')]
];
const W_QUICK_GO = { codes: openWAllCodes, power: () => WCALC.power(), charge: () => WCALC.charge(), pipes: () => WCALC.pipes(), brk: () => CALC.brk(), rem: () => { cliTab = 'rem'; go('cli'); }, docs: openWDocs };

const W_RENDER = {};
W_RENDER.home = () => {
  const v = $('#v-home');
  if (!W_BRANDS.some(b => b[0] === S.wBrand)) S.wBrand = 'samsung';
  const nCodes = Object.values(CODE_SETS).filter(s => s.dept === 'wind').reduce((a, s) => a + s.list.length, 0);
  v.innerHTML = `
    <div class="hero-home">
      <svg class="big-fan" viewBox="0 0 100 100">${fanSVG()}</svg>
      <h2>Що з кондиціонером?</h2>
      <p>Код з дисплея — і одразу причина, що перевірити і як усунути.</p>
      <div class="err-box">
        <div class="chips" id="wChips">${W_BRANDS.map(([id, n]) => `<button class="chip ${S.wBrand === id ? 'on' : ''}" data-brand="${id}">${n}</button>`).join('')}</div>
        <div class="err-in"><input id="wErrQ" type="text" autocomplete="off" placeholder="E1" aria-label="Код помилки"><button class="btn lime" id="wErrAll">Усі коди</button></div>
        <div class="res" id="wErrRes"></div>
      </div>
    </div>
    ${remHomeHTML()}
    <button class="refhero" data-wguide><span class="ci">${ICON.book}</span><span><b>Міні-довідник</b><small>Wi-Fi і додатки, пульт, чистка, написи на дисплеї</small></span><span class="arr">→</span></button>
    <div class="sec"><h3>Швидкий доступ</h3></div>
    <div class="qgrid">${W_QUICK.map(([k, t, ico]) => `<button class="ctile qtile" data-wquick="${k}"><span class="ci">${ico}</span><b>${t}</b></button>`).join('')}</div>
    <div class="sec"><h3>Пошук по всьому</h3></div>
    <div class="search">${ICON.search}<input id="wgq" type="search" placeholder="Модель, код, клієнт…" aria-label="Пошук"></div>
    <div id="wgres"></div>
    ${!nCodes ? '' : `<p class="mute" style="font-size:12.5px;margin-top:14px">У базі ${nCodes} ${plural(nCodes, 'код', 'коди', 'кодів')} кондиціонерів з мануалів виробників.</p>`}`;
  const q = $('#wErrQ', v);
  const runErr = () => {
    const box = $('#wErrRes', v), val = q.value.trim();
    if (!val) { box.innerHTML = ''; return; }
    const grp = ids => ids.map(sid => ({ sid, list: findCodes(sid, val) })).filter(g => g.list.length);
    const html = gs => { const n = gs.reduce((a, g) => a + g.list.length, 0), many = gs.length > 1; return gs.map(g => `${many ? `<h4 class="cgh">${esc(CODE_SETS[g.sid].name)}</h4>` : ''}${g.list.slice(0, 12).map(c => codeAcc(g.sid, c, n <= 3)).join('')}`).join(''); };
    const own = wSets(S.wBrand);
    if (!own.length && !Object.values(CODE_SETS).some(s => s.dept === 'wind')) { box.innerHTML = `<div class="empty">Таблиці кодів кондиціонерів ще завантажуються в базу.</div>`; return; }
    const gs = grp(own);
    if (gs.length) { box.innerHTML = html(gs); return; }
    const other = grp(Object.keys(CODE_SETS).filter(id => CODE_SETS[id].dept === 'wind'));
    box.innerHTML = other.length
      ? `<div class="warnbox" style="font-size:13.5px;margin-bottom:8px">У ${esc(wBrandName(S.wBrand))} коду «${esc(val)}» немає${own.length ? '' : ' (таблиці ще немає)'}. Знайдено в інших брендах:</div>${html(other)}`
      : `<div class="empty">Код «${esc(val)}» не знайдено.<br>Перевірте букву і цифри (E1 = E01) або загальний пошук нижче.</div>`;
  };
  q.addEventListener('input', runErr);
  $('#wChips', v).onclick = e => { const b = e.target.closest('[data-brand]'); if (!b) return; S.wBrand = b.dataset.brand; save(); $$('#wChips .chip', v).forEach(c => c.classList.toggle('on', c === b)); runErr(); };
  $('#wErrAll', v).onclick = () => { const ids = wSets(S.wBrand); if (ids.length === 1) openCodes(ids[0]); else if (ids.length) openSheet('Коди — ' + wBrandName(S.wBrand), ids.map(setItem).join('')); else openWAllCodes(); };
  $('[data-wguide]', v).onclick = () => openWGuide();
  $('.qgrid', v).onclick = e => { const b = e.target.closest('[data-wquick]'); if (b) W_QUICK_GO[b.dataset.wquick](); };
  const gq = $('#wgq', v);
  gq.addEventListener('input', () => wSearch(gq.value));
};
function wSearch(q) {
  const box = $('#wgres'), n = norm(q);
  if (n.length < 2) { box.innerHTML = ''; return; }
  const words = q.toLowerCase().split(/\s+/).filter(Boolean), hit = s => { const t = String(s).toLowerCase(); return words.every(w => t.includes(w)) || norm(s).includes(n); };
  const codes = [];
  for (const [sid, set] of Object.entries(CODE_SETS)) if (set.dept === 'wind') for (const c of set.list) { const sc = codeKey(q).length >= 2 ? codeScore(c, q) : 0; if (sc >= 2 || hit(c.c + ' ' + c.ua + ' ' + c.en)) codes.push({ sid, c, sc }); }
  codes.sort((a, b) => b.sc - a.sc);
  const ms = wModels().filter(m => hit(m.model + ' ' + wBrandName(m.brand) + ' ' + m.series + ' ' + m.size + ' ' + m.kwC + 'квт')).slice(0, 8);
  const cl = S.clients.filter(c => hit(c.name + ' ' + (c.phone || '') + ' ' + (c.addr || ''))).slice(0, 5);
  if (!codes.length && !ms.length && !cl.length) { box.innerHTML = '<div class="empty">Нічого не знайдено</div>'; return; }
  box.innerHTML = `<div class="stagger">
    ${codes.length ? `<div class="res-group"><h4>Коди помилок</h4>${codes.slice(0, 8).map(({ sid, c }) => `<button class="res-item" data-code="${sid}|${esc(c.c)}"><span class="badge ${c.t === 'A' ? 'red' : 'warn'}">${esc(c.c)}</span><span><b>${esc(c.ua)}</b><small>${esc(CODE_SETS[sid].name)}</small></span></button>`).join('')}</div>` : ''}
    ${ms.length ? `<div class="res-group"><h4>Моделі</h4>${ms.map(wCard).join('')}</div>` : ''}
    ${cl.length ? `<div class="res-group"><h4>Клієнти</h4>${cl.map(cliCard).join('')}</div>` : ''}</div>`;
  stagger(box);
}
function openWAllCodes() {
  const have = W_BRANDS.filter(([b]) => wSets(b).length);
  openSheet('Коди помилок кондиціонерів', have.length ? have.map(([b, n]) => `<div class="res-group"><h4>${n}</h4>${wSets(b).map(setItem).join('')}</div>`).join('') : `<div class="wph"><svg viewBox="0 0 100 100">${fanSVG()}</svg>Таблиці кодів ще не додані.</div>`, { full: true });
}
/* ---------- міні-довідник WIND ---------- */
let wgSec = 'wifi', wgBr = '';
function openWGuide() {
  const brands = [['', 'Усі']].concat(W_BRANDS.map(b => [b[0], b[1]]));
  const sh = openSheet('Міні-довідник', `<div class="chips wrap" data-gsec>${W_GUIDE_SECS.map(([k, n]) => `<button class="chip" data-k="${k}">${n}</button>`).join('')}</div>
    <div class="chips wrap gbr" data-gbr>${brands.map(([k, n]) => `<button class="chip sm" data-k="${k}">${esc(n)}</button>`).join('')}</div><div id="wgList"></div>`, { full: true });
  const draw = () => {
    $$('[data-gsec] .chip', sh).forEach(c => c.classList.toggle('on', c.dataset.k === wgSec));
    /* фільтр бренду — лише там, де картки справді різні для брендів */
    const has = new Set(W_GUIDES.filter(g => g.sec === wgSec && g.brand).map(g => g.brand));
    $('[data-gbr]', sh).classList.toggle('hidden', has.size < 2);
    if (wgBr && !has.has(wgBr)) wgBr = '';
    $$('[data-gbr] .chip', sh).forEach(c => { c.classList.toggle('hidden', !!c.dataset.k && !has.has(c.dataset.k)); c.classList.toggle('on', c.dataset.k === wgBr); });
    const list = W_GUIDES.filter(g => g.sec === wgSec && (!wgBr || !g.brand || g.brand === wgBr)).sort((a, b) => (a.brand ? 1 : 0) - (b.brand ? 1 : 0));
    $('#wgList', sh).innerHTML = list.map((g, i) => `<div class="acc rcard${i === 0 ? ' open' : ''}"><button class="rh" data-acc><span class="ri">${g.brand ? esc(wBrandName(g.brand).slice(0, 2)) : '★'}</span><span class="rt">${esc(g.t)}<small>${g.brand ? esc(wBrandName(g.brand)) : 'Для всіх брендів'}</small></span><svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>
      <div class="ab"><div><div class="ai"><div class="kbox"><div class="kt">Коротко</div><ul>${g.k.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="gbody">${g.body}</div>${srcDet(g.src)}</div></div></div></div>`).join('') || '<p class="mute">Для цього бренду в розділі поки нічого — дивіться «Усі».</p>';
  };
  $('[data-gsec]', sh).onclick = e => { const b = e.target.closest('[data-k]'); if (b) { wgSec = b.dataset.k; draw(); } };
  $('[data-gbr]', sh).onclick = e => { const b = e.target.closest('[data-k]'); if (b) { wgBr = b.dataset.k; draw(); } };
  draw();
}

function openWDocs() {
  openSheet('Сайти виробників', `<p class="mute" style="font-size:13.5px;margin-top:0">Офіційні сайти: каталоги, інструкції з монтажу, сервісні мануали.</p><div class="links">${W_BRANDS.map(([b, n]) => `<a href="${esc(W_SITES[b])}" target="_blank" rel="noopener">${esc(n)}<span>↗</span></a>`).join('')}${W_SERIES.filter(s => s.src).map(s => `<a href="${esc(s.src)}" target="_blank" rel="noopener">${esc(wBrandName(s.brand) + ' ' + s.name)}<span>джерело ↗</span></a>`).join('')}</div>`);
}

/* ---------- обладнання WIND ---------- */
let wgBrand = 'all', wgQ = '', wgSize = 'all';
const wCard = m => `<div class="mcard" data-wm="${esc(m.wid)}" role="button" tabindex="0"><div class="thumb wthumb">${wThumb(m)}</div>
  <div><div class="nm">${esc(m.series)} ${esc(m.size)}</div><div class="sub">${esc(wBrandName(m.brand))} · ${esc(m.model)}</div>
  <div class="kpis">${[m.kwC ? fmt(m.kwC) + ' кВт' : '', m.ref, m.tmin != null ? 'тепло до ' + m.tmin + ' °C' : '', m.wifi && /вбуд/i.test(m.wifi) ? 'Wi-Fi' : ''].filter(Boolean).map(x => `<span class="badge">${esc(x)}</span>`).join('')}</div></div></div>`;
W_RENDER.gear = () => {
  const v = $('#v-gear'), all = wModels();
  const sizes = [...new Set(all.map(m => m.size))].sort();
  v.innerHTML = `<h1 class="h-title">Кондиціонери</h1>
    <div class="search" style="margin-bottom:10px">${ICON.search}<input id="wfq" type="search" placeholder="Модель, серія або клас, напр. 12" value="${esc(wgQ)}" aria-label="Пошук моделі"></div>
    <div class="chips wrap" id="wgB"><button class="chip ${wgBrand === 'all' ? 'on' : ''}" data-b="all">Усі</button>${W_BRANDS.map(([b, n]) => `<button class="chip ${wgBrand === b ? 'on' : ''}" data-b="${b}">${n}</button>`).join('')}</div>
    ${sizes.length ? `<div class="chips wrap" id="wgS" style="margin-top:8px"><button class="chip ${wgSize === 'all' ? 'on' : ''}" data-s="all">Усі класи</button>${sizes.map(s => `<button class="chip ${wgSize === s ? 'on' : ''}" data-s="${s}">${s}</button>`).join('')}</div>` : ''}
    <div id="wglist" style="margin-top:12px"></div>`;
  const draw = () => {
    const n = norm(wgQ);
    const list = all.filter(m => (wgBrand === 'all' || m.brand === wgBrand) && (wgSize === 'all' || m.size === wgSize) && (!n || norm(m.model + m.series + wBrandName(m.brand) + m.size).includes(n)));
    $('#wglist', v).innerHTML = !all.length
      ? `<div class="wph"><svg viewBox="0 0 100 100">${fanSVG()}</svg><b style="color:var(--ink)">Каталог наповнюється</b>Моделі Samsung, Midea, AUX, Cooper&Hunter і Bosch додаються з даташитів виробників.</div>`
      : list.length ? `<div class="mlist stagger">${list.map(wCard).join('')}</div>` : '<div class="empty">Нічого не знайдено</div>';
    stagger(v);
  };
  $('#wfq', v).addEventListener('input', e => { wgQ = e.target.value; draw(); });
  $('#wgB', v).onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; wgBrand = b.dataset.b; $$('#wgB .chip', v).forEach(c => c.classList.toggle('on', c === b)); draw(); };
  const ws = $('#wgS', v); if (ws) ws.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; wgSize = b.dataset.s; $$('#wgS .chip', v).forEach(c => c.classList.toggle('on', c === b)); draw(); };
  draw();
};
function openWModel(wid) {
  const m = wModel(wid); if (!m) return;
  const s = W_SERIES.find(x => x.id === m.sid) || {};
  const rows = [['Холод', m.kwC && fmt(m.kwC) + ' кВт'], ['Тепло', m.kwH && fmt(m.kwH) + ' кВт'], ['Фреон', m.ref], ['SEER / клас', m.seer], ['SCOP / клас', m.scop],
    ['Обігрів до', m.tmin != null && m.tmin + ' °C'], ['Труби (рідина + газ)', m.pipe], ['Макс. траса', m.lmax && m.lmax + ' м'], ['Макс. перепад висот', m.hmax && m.hmax + ' м'],
    ['Траса без дозаправки', m.lfree && m.lfree + ' м'], ['Дозаправка', m.gpm && m.gpm + ' г/м'], ['Шум внутр. блоку від', m.db && m.db + ' дБ(А)'], ['Wi-Fi', m.wifi]].filter(r => r[1]);
  const sh = openSheet(wBrandName(m.brand) + ' ' + m.series + ' ' + m.size, `
    <div class="hero"><button class="ph wthumb" data-photo aria-label="Відкрити фото">${wThumb(m)}<span class="cam">${ICON.cam}</span></button><div><h3>${esc(wBrandName(m.brand))}</h3><div class="mute" style="font-size:13px;font-weight:700">${esc(m.model)}</div>${s.note ? `<p style="margin:6px 0 0;font-size:14px">${esc(s.note)}</p>` : ''}</div></div>
    <table class="spec">${rows.map(([k, val]) => `<tr><td>${k}</td><td>${esc(val)}</td></tr>`).join('')}</table>
    ${m.lfree && m.gpm ? `<button class="btn lime block" style="margin-top:12px" data-wch>Розрахувати дозаправку для цієї моделі</button>` : ''}
    ${s.src ? `<p class="mute" style="font-size:12.5px;margin-top:12px">Джерело: <a href="${esc(s.src)}" target="_blank" rel="noopener">${esc(s.src.replace(/^https?:\/\//, '').slice(0, 60))}</a></p>` : ''}
    <h4 style="margin:16px 0 6px">Мої нотатки</h4><textarea data-mnote="w:${esc(wid)}" placeholder="Нюанси монтажу, що варто пам'ятати…" style="min-height:80px">${esc(S.notes['w:' + wid] || '')}</textarea>`, { full: true });
  const b = $('[data-wch]', sh); if (b) b.onclick = () => WCALC.charge(m);
  sh.dataset.model = 'w:' + wid;
  $('[data-photo]', sh).onclick = () => openPhoto('w:' + wid);
}

/* ---------- розрахунки WIND ---------- */
const W_CALCS = [
  ['power', 'Потужність', 'за площею кімнати', QI('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M9 19v-9"/>')],
  ['charge', 'Дозаправка фреону', 'за довжиною траси', QI('<path d="M9 3h6v4H9zM8 7h8l1 4v9a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-9z"/><path d="M10 14h4"/>')],
  ['pipes', 'Траси і труби', 'діаметри, довжини', QI('<path d="M3 8h10a4 4 0 0 1 4 4v9M3 14h6a2 2 0 0 1 2 2v5"/>')],
  ['brk', 'Автомат і кабель', 'живлення блоку', QI('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 7v5M10 12h4"/>')]
];
W_RENDER.calc = () => {
  const v = $('#v-calc'), mine = S.calcs.map((c, i) => [c, i]).filter(([c]) => (c.d || 'sun') === 'wind');
  v.innerHTML = `<h1 class="h-title">Розрахунок</h1>
    <div class="cgrid stagger">${W_CALCS.map(([k, t, s, i]) => `<button class="ctile" data-wcalc="${k}"><span class="ci">${i}</span><span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>
    ${mine.length ? `<div class="sec"><h3>Збережені розрахунки</h3></div>${mine.reverse().map(([c, i]) => `<div class="res-item"><span><b>${esc(c.name)}</b><small>${esc(c.sum)} · ${esc(c.date)}</small></span><button class="icon-btn" style="margin-left:auto" data-calcdel="${i}" aria-label="Видалити">${ICON.close}</button></div>`).join('')}` : ''}`;
  $('.cgrid', v).onclick = e => { const b = e.target.closest('[data-wcalc]'); if (b) (b.dataset.wcalc === 'brk' ? CALC.brk : WCALC[b.dataset.wcalc])(); };
  stagger(v);
};
const WCALC = {};
WCALC.power = () => {
  const sh = openSheet('Потужність за площею', `
    <div class="result"><div class="lbl">Потрібна потужність на холод</div><div class="big" data-o="kw">—</div>
      <div class="sub"><div>BTU/год<b data-o="btu">—</b></div><div>Рекомендований клас<b data-o="cls">—</b></div></div>
      <div class="btu-row">${W_SIZES.map(([s, kw]) => `<span data-cls="${s}">${s} · ${fmt(kw)}</span>`).join('')}</div></div>
    ${numIn('Площа кімнати', 'data-i="a"', 20, 'м²')}
    <button class="morebtn" data-more>⚙️ Нюанси: висока стеля, сонячна сторона</button>
    <div class="hidden" data-nu>${numIn('Висота стелі', 'data-i="h"', 2.7, 'м')}
      <div class="chips wrap" data-sun><button class="chip on" data-k="1">Звичайна кімната</button><button class="chip" data-k="1.15">Сонячна сторона / мансарда +15 %</button></div></div>
    <p class="mute" style="font-size:13px">Орієнтир: ≈ 1 кВт холоду на 10 м² при стелі до 2,7 м. Для кухонь, скління на південь, серверних — беріть клас вище.</p>
    <button class="btn block" style="margin-top:6px" data-sv>Зберегти розрахунок</button>`);
  let k = 1;
  $('[data-more]', sh).onclick = () => $('[data-nu]', sh).classList.toggle('hidden');
  $('[data-sun]', sh).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; k = +b.dataset.k; $$('[data-sun] .chip', sh).forEach(c => c.classList.toggle('on', c === b)); run(); };
  let last = '';
  const run = () => {
    const A = num($('[data-i="a"]', sh).value), H = num($('[data-i="h"]', sh).value) || 2.7;
    if (!(A > 0)) return;
    const kw = A * 0.1 * Math.max(1, H / 2.7) * k, pick = W_SIZES.find(x => x[1] >= kw * 0.95) || W_SIZES[W_SIZES.length - 1];
    $('[data-o="kw"]', sh).innerHTML = `${fmt(kw)}<small>кВт</small>`;
    $('[data-o="btu"]', sh).textContent = fmt(kw * 3412, 0);
    $('[data-o="cls"]', sh).textContent = pick[1] >= kw * 0.95 ? `${pick[0]} (${fmt(pick[1])} кВт)` : 'мульти або 2 блоки';
    $$('[data-cls]', sh).forEach(x => x.classList.toggle('on', x.dataset.cls === pick[0]));
    last = `${fmt(A, 0)} м² → ${fmt(kw)} кВт, клас ${pick[0]}`;
  };
  sh.addEventListener('input', run); run();
  $('[data-sv]', sh).onclick = () => askSave(last);
};
WCALC.charge = (m) => {
  const ms = wModels().filter(x => x.lfree && x.gpm);
  const sh = openSheet('Дозаправка фреону', `
    <div class="result"><div class="lbl">Додати фреону</div><div class="big" data-o="g">—</div>
      <div class="sub"><div>Понад норму<b data-o="dl">—</b></div><div>Без дозаправки до<b data-o="lf">—</b></div></div></div>
    ${ms.length ? `<div class="field"><label>Модель (підставить дані з даташиту)</label><select data-wm><option value="">— вручну —</option>${ms.map(x => `<option value="${esc(x.wid)}" ${m && m.wid === x.wid ? 'selected' : ''}>${esc(wBrandName(x.brand) + ' ' + x.series + ' ' + x.size)}</option>`).join('')}</select></div>` : ''}
    ${numIn('Довжина траси', 'data-i="l"', 7, 'м')}
    <div class="row2">${numIn('Траса без дозаправки', 'data-i="f"', m && m.lfree || 5, 'м')}${numIn('Дозаправка на метр', 'data-i="g"', m && m.gpm || 20, 'г/м')}</div>
    <p class="mute" style="font-size:13px">Обидва числа — з таблички зовнішнього блоку або з інструкції з монтажу. Типово 5–7,5 м без дозаправки і 12–20 г/м для рідинної труби 1/4″; для 3/8″ — більше (30–40 г/м).</p>
    <div class="warnbox" style="font-size:13.5px">Заправляйте тим самим фреоном, що на табличці (R32 ≠ R410A), рідкою фазою з ваг.</div>
    <button class="btn block" style="margin-top:10px" data-sv>Зберегти розрахунок</button>`);
  let last = '';
  const run = () => {
    const L = num($('[data-i="l"]', sh).value), F = num($('[data-i="f"]', sh).value), G = num($('[data-i="g"]', sh).value);
    const d = Math.max(0, L - F), g = d * G;
    $('[data-o="g"]', sh).innerHTML = isFinite(g) ? `${fmt(g, 0)}<small>г</small>` : '—';
    $('[data-o="dl"]', sh).textContent = isFinite(d) ? fmt(d) + ' м' : '—';
    $('[data-o="lf"]', sh).textContent = isFinite(F) ? fmt(F) + ' м' : '—';
    last = `траса ${fmt(L)} м → +${fmt(g, 0)} г`;
  };
  const sel = $('[data-wm]', sh); if (sel) sel.onchange = () => { const x = wModel(sel.value); if (x) { $('[data-i="f"]', sh).value = x.lfree; $('[data-i="g"]', sh).value = x.gpm; } run(); };
  sh.addEventListener('input', run); run();
  $('[data-sv]', sh).onclick = () => askSave(last);
};
WCALC.pipes = () => {
  const ms = wModels().filter(x => x.pipe);
  openSheet('Траси і труби', `
    <p class="mute" style="font-size:13.5px;margin-top:0">Типові значення для побутових спліт-систем. Точні — в інструкції з монтажу конкретної моделі${ms.length ? ' (і в картці моделі)' : ''}.</p>
    <div class="rbody"><table><tr><th>Клас</th><th>Рідина</th><th>Газ</th><th>Макс. траса, м</th><th>Перепад, м</th></tr>${W_PIPES.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>
    <div class="note" style="font-size:13.5px;margin-top:12px"><b>Мінімум траси</b> — зазвичай 3 м: коротша траса дає шум і гірше мастило компресора.<br><b>Петля</b> — не скручуйте залишок труби кільцями горизонтально, краще вертикальна петля або обрізати.<br><b>Вакуум</b> — до ≤ 500 мкм рт. ст. (≈ 67 Па), потім витримка 10–15 хв без падіння.</div>
    ${ms.length ? `<div class="sec"><h3>З каталогу</h3></div><div class="rbody"><table><tr><th>Модель</th><th>Труби</th><th>Макс. траса</th></tr>${ms.map(x => `<tr><td>${esc(wBrandName(x.brand) + ' ' + x.series + ' ' + x.size)}</td><td>${esc(x.pipe)}</td><td>${x.lmax ? x.lmax + ' м' : '—'}</td></tr>`).join('')}</table></div>` : ''}`, { full: true });
};
