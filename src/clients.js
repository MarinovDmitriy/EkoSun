/* ================= Клієнти, кошториси, прайс, нагадування (спільні для SUN і WIND) ================= */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dmy = iso => iso ? iso.split('-').reverse().join('.') : '';
const daysTo = iso => Math.round((new Date(iso + 'T00:00') - new Date(isoDay() + 'T00:00')) / 864e5);
const addMonths = (iso, n) => { const d = new Date(iso + 'T00:00'); d.setMonth(d.getMonth() + n); return isoDay(d); };
const money = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' грн';
const MON = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
const KIND = { work: 'Роботи', mat: 'Матеріали', eq: 'Обладнання' };
const getCli = id => S.clients.find(c => c.id === id);
const remType = id => REM_TYPES.find(t => t[0] === id) || REM_TYPES[REM_TYPES.length - 1];
/* «Інше» — своя назва задачі */
const remTitle = r => (r.type === 'other' && r.title) ? r.title : remType(r.type)[1];
function getPrice() {
  if (!S.price) { S.price = PRICE_TPL.map(([d, k, n, u]) => ({ id: uid() + Math.random().toString(36).slice(2, 4), d, k, n, u, p: null })); save(); }
  return S.price;
}
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const cliDepts = c => { const s = new Set((c.eq || []).map(e => e.t)); for (const e of c.ests || []) for (const l of e.lines) if (l.d) s.add(l.d); for (const r of S.rems) if (r.cid === c.id && remType(r.type)[3]) s.add(remType(r.type)[3]); return s; };
const nextRem = cid => S.rems.filter(r => r.cid === cid).sort((a, b) => a.date.localeCompare(b.date))[0];
function cliCard(c) {
  const ds = cliDepts(c), nr = nextRem(c.id), late = nr && daysTo(nr.date) < 0;
  return `<button class="cli" data-cli="${c.id}"><span class="av">${esc(initials(c.name))}</span><span style="min-width:0"><b>${esc(c.name)}</b><small>${esc([c.addr, c.phone].filter(Boolean).join(' · ') || 'без контактів')}</small></span>
    <span class="tg">${nr ? `<i class="${late ? 'r' : ''}">${late ? '!' : '⏰'} ${dmy(nr.date).slice(0, 5)}</i>` : ''}${ds.has('sun') ? '<i class="s">SUN</i>' : ''}${ds.has('wind') ? '<i class="w">WIND</i>' : ''}</span></button>`;
}
function remLine(r) {
  const c = getCli(r.cid), d = new Date(r.date + 'T00:00'), dt = daysTo(r.date);
  const cls = dt < 0 ? 'late' : dt <= 14 ? 'soon' : '';
  const when = dt < 0 ? `прострочено на ${-dt} ${plural(-dt, 'день', 'дні', 'днів')}` : dt === 0 ? 'сьогодні' : dt === 1 ? 'завтра' : `через ${dt} ${plural(dt, 'день', 'дні', 'днів')}`;
  return `<button class="remline ${cls}" data-rem="${r.id}"><span class="rd">${d.getDate()}<small>${MON[d.getMonth()]}</small></span><span style="min-width:0"><b>${esc(remTitle(r))}</b><small>${esc(c ? c.name : 'клієнт видалений')} · ${when}</small></span></button>`;
}
function remHomeHTML() {
  const list = S.rems.filter(r => daysTo(r.date) <= 21).filter(r => { const d = remType(r.type)[3]; return !d || d === S.dept; }).sort((a, b) => a.date.localeCompare(b.date));
  if (!list.length) return '';
  return `<div class="sec"><h3>Нагадування</h3><button class="badge" data-allrem style="border:0">усі →</button></div>${list.slice(0, 3).map(remLine).join('')}`;
}

/* ---------- вкладка Клієнти ---------- */
let cliTab = 'list', cliQ = '', prDept = null;
render.cli = () => {
  const v = $('#v-cli');
  const tabs = [['list', 'Клієнти'], ['rem', 'Нагадування'], ['price', 'Прайс']];
  const nLate = S.rems.filter(r => daysTo(r.date) < 0).length;
  v.innerHTML = `<h1 class="h-title">Клієнти</h1>
    <div class="seg" id="cSeg"><span class="pill"></span>${tabs.map(([k, n]) => `<button data-t="${k}" class="${cliTab === k ? 'on' : ''}">${n}${k === 'rem' && nLate ? ` <span class="pcount" style="display:inline-grid;min-width:20px;height:20px;font-size:11px;background:var(--red);color:#fff">${nLate}</span>` : ''}</button>`).join('')}</div>
    <div id="cBody" style="margin-top:12px"></div>`;
  segPill($('#cSeg', v));
  $('#cSeg', v).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; cliTab = b.dataset.t; $$('#cSeg button', v).forEach(x => x.classList.toggle('on', x === b)); segPill($('#cSeg', v)); drawCliBody(); };
  drawCliBody();
};
function drawCliBody() {
  const box = $('#cBody'); if (!box) return;
  box.style.animation = 'none'; box.offsetHeight; box.style.animation = 'viewIn .35s';
  if (cliTab === 'list') {
    box.innerHTML = `<div class="search" style="margin-bottom:10px">${ICON.search}<input id="cq" type="search" placeholder="Ім'я, телефон, адреса" value="${esc(cliQ)}"></div><div id="clist"></div>`;
    const draw = () => {
      const n = norm(cliQ), list = S.clients.filter(c => !n || norm(c.name + c.phone + c.addr + (c.note || '')).includes(n)).sort((a, b) => (b.upd || 0) - (a.upd || 0));
      $('#clist').innerHTML = !S.clients.length
        ? `<div class="wph">${ICON.plus.replace('<svg', '<svg style="stroke:var(--lime-t);fill:none;stroke-width:1.6"')}<b style="color:var(--ink)">Поки порожньо</b>Додайте клієнта — і тут будуть його кошториси, обладнання та нагадування про сервіс.<button class="btn lime" data-newcli style="margin-top:6px">Додати клієнта</button></div>`
        : list.length ? `<div class="stagger">${list.map(cliCard).join('')}</div>` : '<div class="empty">Нікого не знайдено</div>';
      stagger(box);
    };
    $('#cq', box).addEventListener('input', e => { cliQ = e.target.value; draw(); });
    draw();
  } else if (cliTab === 'rem') {
    const all = S.rems.slice().sort((a, b) => a.date.localeCompare(b.date));
    const g = [['Прострочені', all.filter(r => daysTo(r.date) < 0)], ['Найближчі 30 днів', all.filter(r => daysTo(r.date) >= 0 && daysTo(r.date) <= 30)], ['Пізніше', all.filter(r => daysTo(r.date) > 30)]].filter(x => x[1].length);
    box.innerHTML = (g.length ? g.map(([t, l]) => `<div class="sec" style="margin-top:6px"><h3>${t}</h3></div>${l.map(remLine).join('')}`).join('')
      : `<div class="wph"><svg viewBox="0 0 24 24" style="stroke:var(--lime-t);fill:none;stroke-width:1.6"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg><b style="color:var(--ink)">Нагадувань немає</b>Чистка кондиціонера раз на рік, дозаправка, ТО станції — додайте, і застосунок підкаже вчасно.</div>`)
      + `<button class="btn lime block" style="margin-top:12px" data-newrem>+ Нагадування</button>`;
  } else {
    if (!prDept) prDept = S.dept;
    const pr = getPrice(), firm = S.firm || {};
    box.innerHTML = `<div class="chips" id="prD"><button class="chip ${prDept === 'sun' ? 'on' : ''}" data-d="sun">☀️ SUN</button><button class="chip ${prDept === 'wind' ? 'on' : ''}" data-d="wind">❄️ WIND</button></div>
      <p class="mute" style="font-size:13px;margin:8px 2px">Впишіть ціну один раз — вона підставиться в кожен кошторис. Тап по назві — змінити або видалити.</p>
      ${['work', 'mat'].map(k => `<div class="est-grp">${KIND[k]}</div>${pr.filter(x => x.d === prDept && x.k === k).map(x => `<div class="pitem"><span style="min-width:0;flex:1" data-pedit="${x.id}"><b>${esc(x.n)}</b><small>за ${esc(x.u)}</small></span><input class="price-in" type="number" inputmode="decimal" placeholder="ціна" value="${x.p ?? ''}" data-pp="${x.id}"></div>`).join('')}`).join('')}
      <button class="btn block" style="margin-top:10px" data-newprice>+ Позиція прайсу</button>
      <button class="menu-item" style="margin-top:14px" data-firm><span class="ci">${ICON.edit}</span><span><b>Шапка кошторису</b><small>${esc(firm.name || 'EkoKlimatPRO')}${firm.phone ? ' · ' + esc(firm.phone) : ' · додайте телефон'}</small></span></button>`;
    $('#prD', box).onclick = e => { const b = e.target.closest('[data-d]'); if (b) { prDept = b.dataset.d; drawCliBody(); } };
  }
}
function cliFab() { if (cliTab === 'rem') editRem(null); else if (cliTab === 'price') editPrice(null); else editClient(null); }

/* ---------- клієнт ---------- */
function editClient(c, after) {
  const isNew = !c; c = c || { id: uid(), name: '', phone: '', addr: '', note: '', eq: [], ests: [] };
  const sh = openSheet(isNew ? 'Новий клієнт' : 'Дані клієнта', `
    <div class="field"><label>Ім'я</label><input type="text" data-f="name" value="${esc(c.name)}" placeholder="Іван Петренко"></div>
    <div class="field"><label>Телефон</label><input type="tel" data-f="phone" value="${esc(c.phone)}" placeholder="+380…" inputmode="tel"></div>
    <div class="field"><label>Адреса</label><input type="text" data-f="addr" value="${esc(c.addr)}" placeholder="Кропивницький, вул. …"></div>
    <button class="btn lime block" data-ok>${isNew ? 'Створити' : 'Зберегти'}</button>
    ${isNew ? '' : '<button class="btn ghost block" style="margin-top:8px;color:var(--red)" data-del>Видалити клієнта</button>'}`);
  setTimeout(() => { const f = $('[data-f="name"]', sh); if (isNew && f) f.focus(); }, 400);
  $('[data-ok]', sh).onclick = () => {
    for (const el of $$('[data-f]', sh)) c[el.dataset.f] = el.value.trim();
    if (!c.name) { toast('Вкажіть ім\'я'); return; }
    c.upd = Date.now(); if (isNew) S.clients.push(c); save(); closeSheet();
    if (isNew) openClient(c.id); else if (after) after();
    if (cur === 'cli') drawCliBody();
  };
  const d = $('[data-del]', sh); if (d) d.onclick = () => confirmBox(`Видалити «${c.name}» разом з кошторисами і нагадуваннями?`, 'Видалити', () => {
    (c.media || []).forEach(m => mediaDel(c.id + ':' + m.id));
    S.clients = S.clients.filter(x => x.id !== c.id); S.rems = S.rems.filter(r => r.cid !== c.id); save(); while (stack.length) closeSheet(); render[cur](); toast('Клієнта видалено');
  });
}
let cTab = 'info';
function openClient(id) {
  const c = getCli(id); if (!c) return;
  c.eq = c.eq || []; c.ests = c.ests || [];
  const sh = openSheet(c.name, '<div data-cbody></div>', { full: true });
  sh.dataset.cli = id;
  const draw = () => {
    const rems = S.rems.filter(r => r.cid === id).sort((a, b) => a.date.localeCompare(b.date));
    c.media = c.media || [];
    const cnt = n => n ? `<i class="tdot" aria-label="${n}"></i>` : '';
    const tabs = [['info', 'Огляд', 0], ['est', 'Кошторис', c.ests.length], ['rem', 'Сервіс', rems.length], ['media', 'Фото', c.media.length]];
    $('[data-cbody]', sh).innerHTML = `
      ${c.phone || c.addr ? `<div class="callrow">${c.phone ? `<a class="btn lime" href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">📞 Подзвонити</a>` : '<span></span>'}${c.addr ? `<a class="btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.addr)}" target="_blank" rel="noopener">📍 Маршрут</a>` : ''}</div>` : ''}
      <div class="seg" data-ct><span class="pill"></span>${tabs.map(([k, n, m]) => `<button data-t="${k}" class="${cTab === k ? 'on' : ''}">${n}${cnt(m)}</button>`).join('')}</div>
      <div data-cin style="margin-top:12px"></div>`;
    const seg = $('[data-ct]', sh); segPill(seg);
    seg.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; cTab = b.dataset.t; $$('button', seg).forEach(x => x.classList.toggle('on', x === b)); segPill(seg); inner(); };
    const inner = () => {
      const box = $('[data-cin]', sh);
      box.style.animation = 'none'; box.offsetHeight; box.style.animation = 'viewIn .3s';
      if (cTab === 'info') {
        box.innerHTML = `<div class="ccard"><div><small>Телефон</small><b>${esc(c.phone || '—')}</b><small>Адреса</small><b>${esc(c.addr || '—')}</b></div><button class="icon-btn" data-cedit aria-label="Змінити дані">${ICON.edit}</button></div>
          <div class="sec"><h3>Обладнання на об'єкті</h3></div>
          ${c.eq.length ? c.eq.map((e, i) => `<div class="pitem"><span class="tg"><i class="${e.t === 'wind' ? 'w' : 's'}">${e.t === 'wind' ? 'WIND' : 'SUN'}</i></span><span style="min-width:0;flex:1"><b>${esc(e.txt)}</b><small>${e.date ? 'встановлено ' + dmy(e.date) : ''}</small></span><button class="icon-btn" style="width:34px;height:34px" data-eqdel="${i}" aria-label="Прибрати">${ICON.close}</button></div>`).join('') : '<p class="mute" style="font-size:13.5px;margin:0 2px 8px">Що стоїть у клієнта: модель, потужність, дата монтажу.</p>'}
          <button class="btn block" data-eqopen>+ Додати обладнання</button>
          <div class="hidden" data-eqf><div class="chips" data-eqt style="margin:10px 0 8px"><button class="chip ${S.dept === 'sun' ? 'on' : ''}" data-d="sun">☀️ SUN</button><button class="chip ${S.dept === 'wind' ? 'on' : ''}" data-d="wind">❄️ WIND</button></div>
          <input type="text" data-eqn placeholder="${S.dept === 'wind' ? 'Midea Breezeless 12' : 'Deye SUN-10K-SG04LP3 + 2×АКБ'}">
          <div style="display:flex;gap:8px;margin-top:8px"><input type="date" data-eqd value="${isoDay()}" style="flex:1"><button class="btn lime" data-eqadd>Додати</button></div></div>
          <div class="sec"><h3>Підбір / побажання</h3></div>
          ${(c.picks || []).map((p, i) => `<div class="pick"><div class="pk-h"><span class="tg"><i class="${p.dept === 'wind' ? 'w' : 's'}">${p.dept === 'wind' ? 'WIND' : 'SUN'}</i></span><span style="min-width:0;flex:1"><b>${esc(p.t)}</b><small>${dmy(p.date)}</small></span><button class="icon-btn" style="width:34px;height:34px" data-pkdel="${i}" aria-label="Прибрати">${ICON.close}</button></div>
            <ul>${(p.lines || []).map(l => `<li>${esc(l)}</li>`).join('')}</ul>${p.cv ? `<button class="btn sm" data-pkshow="${i}">🖥 Показати клієнту</button>` : ''}</div>`).join('') || '<p class="mute" style="font-size:13.5px;margin:0 2px 8px">Сюди потрапляє «Підбір системи», обране з порівняння і збережені розрахунки (кнопка «👤 Додати клієнту»).</p>'}
          <textarea data-cwish placeholder="Побажання клієнта: що важливо, бюджет, де ставити…" style="min-height:70px">${esc(c.wish || '')}</textarea>
          <div class="sec"><h3>Нотатки</h3></div>
          <textarea data-cnoteall placeholder="Доступ, ключі, де щиток, побажання…">${esc(c.note || '')}</textarea>`;
        let eqT = S.dept;
        $('[data-eqopen]', box).onclick = ev => { ev.currentTarget.classList.add('hidden'); $('[data-eqf]', box).classList.remove('hidden'); setTimeout(() => $('[data-eqn]', box).focus(), 50); };
        $('[data-eqt]', box).onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; eqT = b.dataset.d; $$('[data-eqt] .chip', box).forEach(x => x.classList.toggle('on', x === b)); };
        $('[data-cedit]', box).onclick = () => editClient(c, () => { sh.querySelector('.sh-head h2').textContent = c.name; draw(); });
        $('[data-eqadd]', box).onclick = () => { const t = $('[data-eqn]', box).value.trim(); if (!t) { toast('Опишіть обладнання'); return; } c.eq.push({ t: eqT, txt: t, date: $('[data-eqd]', box).value }); c.upd = Date.now(); save(); inner(); };
        box.onclick = e => {
          const d = e.target.closest('[data-eqdel]'); if (d) { c.eq.splice(+d.dataset.eqdel, 1); save(); inner(); return; }
          const pd = e.target.closest('[data-pkdel]'); if (pd) { const p = c.picks[+pd.dataset.pkdel]; confirmBox(`Прибрати «${p.t}» від ${dmy(p.date)}?`, 'Прибрати', () => { c.picks.splice(+pd.dataset.pkdel, 1); c.upd = Date.now(); save(); inner(); }); return; }
          const ps = e.target.closest('[data-pkshow]'); if (ps) openClientView(c.picks[+ps.dataset.pkshow].cv);
        };
        $('[data-cwish]', box).oninput = e => { c.wish = e.target.value; c.upd = Date.now(); save(); };
        $('[data-cnoteall]', box).oninput = e => { c.note = e.target.value; c.upd = Date.now(); save(); };
      } else if (cTab === 'est') {
        box.innerHTML = (c.ests.length ? c.ests.map(e => { const t = estTotals(e); return `<button class="cli" data-est="${e.id}"><span class="av">₴</span><span style="min-width:0"><b>${esc(e.title || 'Кошторис')}</b><small>${dmy(e.date)} · ${e.lines.length} ${plural(e.lines.length, 'позиція', 'позиції', 'позицій')}</small></span><span style="margin-left:auto;font-weight:800;white-space:nowrap">${money(t.due)}</span></button>`; }).join('')
          : '<p class="mute" style="font-size:13.5px;margin:0 2px 10px">Кошторис збирається з прайсу в кілька дотиків і вивантажується в PDF або Word.</p>')
          + `<button class="btn lime block" style="margin-top:8px" data-newest>+ Новий кошторис</button>`;
        box.onclick = e => { const b = e.target.closest('[data-est]'); if (b) openEst(id, b.dataset.est, draw); };
        $('[data-newest]', box).onclick = () => { const e = { id: uid(), title: S.dept === 'wind' ? 'Монтаж кондиціонера' : 'Сонячна станція', date: isoDay(), lines: [], disc: 0, pre: 0 }; c.ests.unshift(e); c.upd = Date.now(); save(); openEst(id, e.id, draw); };
      } else if (cTab === 'media') {
        mediaTab(c, box, draw);
      } else {
        box.innerHTML = (rems.length ? rems.map(remLine).join('') : '<p class="mute" style="font-size:13.5px;margin:0 2px 10px">Наприклад, чистка через рік після монтажу.</p>')
          + `<button class="btn lime block" style="margin-top:8px" data-newrem2>+ Нагадування</button>`;
        $('[data-newrem2]', box).onclick = () => editRem(null, id, draw);
      }
    };
    inner();
  };
  sh._redraw = draw;
  draw();
}

/* ---------- кошторис ---------- */
function estTotals(e) {
  const sum = e.lines.reduce((a, l) => a + (+l.q || 0) * (+l.p || 0), 0), disc = sum * (+e.disc || 0) / 100, total = sum - disc;
  return { sum, disc, total, pre: +e.pre || 0, due: total - (+e.pre || 0) };
}
function openEst(cid, eid, onBack) {
  const c = getCli(cid), e = c && c.ests.find(x => x.id === eid); if (!e) return;
  const sh = openSheet('Кошторис', '<div data-eb></div>', { full: true, onClose: () => { if (onBack) onBack(); } });
  let more = !!(e.disc || e.pre);
  const touch = () => { c.upd = Date.now(); save(); };
  const draw = () => {
    const t = estTotals(e);
    const groups = ['eq', 'work', 'mat'].map(k => [k, e.lines.map((l, i) => [l, i]).filter(([l]) => (l.k || 'work') === k)]).filter(g => g[1].length);
    $('[data-eb]', sh).innerHTML = `
      <input type="text" data-et value="${esc(e.title)}" aria-label="Назва кошторису" style="font-weight:800;font-size:17px">
      <div style="display:flex;align-items:center;gap:10px;margin-top:8px"><span class="mute" style="font-size:13px;flex:1;min-width:0">Клієнт: <b style="color:var(--ink)">${esc(c.name)}</b></span><input type="date" data-ed value="${e.date}" aria-label="Дата" style="width:150px;min-height:38px;padding:6px 10px;font-size:14px"></div>
      ${groups.length ? groups.map(([k, ls]) => `<div class="est-grp">${KIND[k]}</div>${ls.map(([l, i]) => `<div class="est-line"><div class="nm">${esc(l.n)}<small>${money(l.p)} за ${esc(l.u || 'шт')}</small></div><div class="sum">${money((+l.q || 0) * (+l.p || 0))}</div>
        <div class="ctl"><div class="stepper"><button data-dq="${i}|-1" aria-label="Менше">−</button><input type="number" inputmode="decimal" value="${l.q}" data-q="${i}"><button data-dq="${i}|1" aria-label="Більше">+</button></div><input class="pr" type="number" inputmode="decimal" value="${l.p ?? ''}" placeholder="ціна" data-p="${i}"><button class="x" data-lx="${i}" aria-label="Прибрати">${ICON.close}</button></div></div>`).join('')}`).join('')
        : `<div class="wph" style="margin-top:14px">Порожній кошторис. Додайте позиції з прайсу — ціни підставляться самі.</div>`}
      <div class="addrow"><button class="btn lime" data-fromprice>+ З прайсу</button><button class="btn" data-own>+ Своя</button></div>
      <button class="morebtn" style="margin-top:10px" data-more>${more ? '▾' : '▸'} Знижка, передоплата, примітка</button>
      <div class="${more ? '' : 'hidden'}" data-mb><div class="row2">${numIn('Знижка', 'data-disc', e.disc || 0, '%')}${numIn('Передоплата', 'data-pre', e.pre || 0, 'грн')}</div>
        <div class="field"><label>Примітка в документі</label><textarea data-en style="min-height:70px" placeholder="Гарантія, строки, умови…">${esc(e.note || '')}</textarea></div></div>
      <div class="est-tot"><div class="r"><span>Сума</span><span data-ts>${money(t.sum)}</span></div>${t.disc ? `<div class="r"><span>Знижка ${e.disc}%</span><span data-tdisc>−${money(t.disc)}</span></div>` : ''}${t.pre ? `<div class="r"><span>Передоплата</span><span>−${money(t.pre)}</span></div>` : ''}
        <div class="big"><span data-tdl>${t.due < 0 ? 'Переплата' : 'До сплати'}</span><b data-td>${money(Math.abs(t.due))}</b></div></div>
      <button class="btn lime block" style="margin-top:12px" data-export>📄 PDF / Word / Надіслати</button>
      <button class="btn ghost block" style="margin-top:8px;color:var(--red)" data-edel>Видалити кошторис</button>`;
  };
  const upTot = () => { const t = estTotals(e), q = s => $(s, sh); q('[data-ts]').textContent = money(t.sum); q('[data-td]').textContent = money(Math.abs(t.due)); q('[data-tdl]').textContent = t.due < 0 ? 'Переплата' : 'До сплати'; if (q('[data-tdisc]')) q('[data-tdisc]').textContent = '−' + money(t.disc); };
  sh.addEventListener('input', ev => {
    const x = ev.target;
    if (x.matches('[data-et]')) e.title = x.value; else if (x.matches('[data-ed]')) e.date = x.value; else if (x.matches('[data-en]')) e.note = x.value;
    else if (x.matches('[data-q]')) { e.lines[+x.dataset.q].q = num(x.value) || 0; const r = x.closest('.est-line'); const l = e.lines[+x.dataset.q]; $('.sum', r).textContent = money(l.q * (+l.p || 0)); upTot(); }
    else if (x.matches('[data-p]')) { const l = e.lines[+x.dataset.p]; l.p = num(x.value) || 0; const r = x.closest('.est-line'); $('.sum', r).textContent = money(l.q * l.p); $('.nm small', r).textContent = money(l.p) + ' за ' + (l.u || 'шт'); upTot(); }
    else if (x.matches('[data-disc]')) { e.disc = Math.min(100, Math.max(0, num(x.value) || 0)); touch(); draw(); setTimeout(() => { const f = $('[data-disc]', sh); f.focus(); }, 0); return; }
    else if (x.matches('[data-pre]')) { e.pre = Math.max(0, num(x.value) || 0); touch(); draw(); setTimeout(() => { const f = $('[data-pre]', sh); f.focus(); }, 0); return; }
    touch();
  });
  sh.addEventListener('click', ev => {
    const x = ev.target;
    const dq = x.closest('[data-dq]'); if (dq) { const [i, d] = dq.dataset.dq.split('|'); const l = e.lines[+i]; l.q = Math.max(0, Math.round(((+l.q || 0) + +d) * 100) / 100); touch(); draw(); return; }
    const lx = x.closest('[data-lx]'); if (lx) { const row = lx.closest('.est-line'); row.style.transition = 'opacity .25s,transform .25s'; row.style.opacity = 0; row.style.transform = 'translateX(30px)'; setTimeout(() => { e.lines.splice(+lx.dataset.lx, 1); touch(); draw(); }, 230); return; }
    if (x.closest('[data-more]')) { more = !more; draw(); return; }
    if (x.closest('[data-fromprice]')) { pricePicker(it => { const ex = e.lines.find(l => l.pid === it.id); if (ex) ex.q = (+ex.q || 0) + 1; else e.lines.push({ pid: it.id, n: it.n, u: it.u, q: 1, p: it.p || 0, k: it.k, d: it.d }); touch(); draw(); }); return; }
    if (x.closest('[data-own]')) { ownLine(l => { e.lines.push(l); touch(); draw(); }); return; }
    if (x.closest('[data-export]')) { if (!e.lines.length) { toast('Кошторис порожній'); return; } exportSheet(c, e); return; }
    if (x.closest('[data-edel]')) { confirmBox('Видалити цей кошторис?', 'Видалити', () => { c.ests = c.ests.filter(y => y.id !== e.id); touch(); closeSheet(); }); }
  });
  draw();
}
function pricePicker(onAdd) {
  let d = S.dept, q = '';
  const cnt = {};
  const sh = openSheet('Додати з прайсу', `<div class="search" style="margin-bottom:8px">${ICON.search}<input type="search" data-pq placeholder="Пошук позиції"></div>
    <div class="chips" data-pd style="margin-bottom:10px"><button class="chip ${d === 'sun' ? 'on' : ''}" data-d="sun">☀️ SUN</button><button class="chip ${d === 'wind' ? 'on' : ''}" data-d="wind">❄️ WIND</button></div>
    <div data-pl></div><button class="btn lime block" style="margin-top:10px" data-close>Готово</button>`, { full: true });
  const draw = () => {
    const n = norm(q), pr = getPrice().filter(x => x.d === d && (!n || norm(x.n).includes(n)));
    $('[data-pl]', sh).innerHTML = ['work', 'mat'].map(k => { const l = pr.filter(x => x.k === k); return l.length ? `<div class="est-grp">${KIND[k]}</div>${l.map(x => `<button class="pitem" data-pick="${x.id}"><span style="min-width:0;flex:1"><b>${esc(x.n)}</b><small>за ${esc(x.u)}</small></span>${cnt[x.id] ? `<span class="pcount">+${cnt[x.id]}</span>` : ''}<span class="pp ${x.p == null ? 'none' : ''}">${x.p == null ? 'без ціни' : money(x.p)}</span></button>`).join('')}` : ''; }).join('') || '<div class="empty">Нічого не знайдено</div>';
  };
  $('[data-pq]', sh).addEventListener('input', e => { q = e.target.value; draw(); });
  $('[data-pd]', sh).onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; d = b.dataset.d; $$('[data-pd] .chip', sh).forEach(x => x.classList.toggle('on', x === b)); draw(); };
  $('[data-pl]', sh).onclick = e => { const b = e.target.closest('[data-pick]'); if (!b) return; const it = getPrice().find(x => x.id === b.dataset.pick); cnt[it.id] = (cnt[it.id] || 0) + 1; onAdd(it); draw(); const nb = $(`[data-pick="${it.id}"]`, sh); if (nb) nb.classList.add('added'); toast(`Додано: ${it.n}`); };
  draw();
}
function ownLine(cb) {
  let k = 'work';
  const sh = openSheet('Своя позиція', `<div class="field"><label>Назва</label><input type="text" data-n placeholder="Напр. кондиціонер Midea 12"></div>
    <div class="chips" data-k style="margin-bottom:12px">${Object.entries(KIND).map(([id, n]) => `<button class="chip ${id === k ? 'on' : ''}" data-v="${id}">${n}</button>`).join('')}</div>
    <div class="row3">${numIn('Кількість', 'data-q', 1)}<div class="field"><label>Од.</label><input type="text" data-u value="шт"></div>${numIn('Ціна', 'data-p', '', 'грн')}</div>
    <button class="btn lime block" data-ok>Додати</button>`);
  $('[data-k]', sh).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; k = b.dataset.v; $$('[data-k] .chip', sh).forEach(x => x.classList.toggle('on', x === b)); };
  $('[data-ok]', sh).onclick = () => { const n = $('[data-n]', sh).value.trim(); if (!n) { toast('Вкажіть назву'); return; } cb({ n, u: $('[data-u]', sh).value.trim() || 'шт', q: num($('[data-q]', sh).value) || 1, p: num($('[data-p]', sh).value) || 0, k, d: S.dept }); closeSheet(); };
}

/* ---------- прайс ---------- */
function editPrice(it) {
  const isNew = !it; it = it || { id: uid(), d: prDept || S.dept, k: 'work', n: '', u: 'шт', p: null };
  const sh = openSheet(isNew ? 'Нова позиція прайсу' : 'Позиція прайсу', `<div class="field"><label>Назва</label><input type="text" data-n value="${esc(it.n)}"></div>
    <div class="chips" data-dd style="margin-bottom:8px"><button class="chip ${it.d === 'sun' ? 'on' : ''}" data-v="sun">SUN</button><button class="chip ${it.d === 'wind' ? 'on' : ''}" data-v="wind">WIND</button></div>
    <div class="chips" data-kk style="margin-bottom:12px"><button class="chip ${it.k === 'work' ? 'on' : ''}" data-v="work">Роботи</button><button class="chip ${it.k === 'mat' ? 'on' : ''}" data-v="mat">Матеріали</button></div>
    <div class="row2"><div class="field"><label>Одиниця</label><input type="text" data-u value="${esc(it.u)}"></div>${numIn('Ціна', 'data-p', it.p ?? '', 'грн')}</div>
    <button class="btn lime block" data-ok>Зберегти</button>${isNew ? '' : '<button class="btn ghost block" style="margin-top:8px;color:var(--red)" data-del>Видалити з прайсу</button>'}`);
  const pick = (sel, key) => $(sel, sh).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; it[key] = b.dataset.v; $$(sel + ' .chip', sh).forEach(x => x.classList.toggle('on', x === b)); };
  pick('[data-dd]', 'd'); pick('[data-kk]', 'k');
  $('[data-ok]', sh).onclick = () => { it.n = $('[data-n]', sh).value.trim(); if (!it.n) { toast('Вкажіть назву'); return; } it.u = $('[data-u]', sh).value.trim() || 'шт'; const p = num($('[data-p]', sh).value); it.p = isFinite(p) ? p : null; if (isNew) getPrice().push(it); save(); closeSheet(); prDept = it.d; drawCliBody(); };
  const del = $('[data-del]', sh); if (del) del.onclick = () => { S.price = getPrice().filter(x => x.id !== it.id); save(); closeSheet(); drawCliBody(); };
}

/* ---------- нагадування ---------- */
function editRem(r, cid, after) {
  const isNew = !r;
  r = r || { id: uid(), cid: cid || (S.clients[0] || {}).id, type: S.dept === 'wind' ? 'clean' : 'to-sun', date: addMonths(isoDay(), S.dept === 'wind' ? 12 : 12), rep: 12, note: '' };
  if (!S.clients.length) { toast('Спершу додайте клієнта'); cliTab = 'list'; if (cur === 'cli') render.cli(); editClient(null); return; }
  const sh = openSheet(isNew ? 'Нове нагадування' : 'Нагадування', `
    ${cid ? '' : `<div class="field"><label>Клієнт</label><select data-c>${S.clients.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => `<option value="${c.id}" ${c.id === r.cid ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>`}
    <div class="flab">Що зробити</div><div class="chips wrap" data-tp style="margin-bottom:12px">${REM_TYPES.map(([id, n]) => `<button class="chip ${r.type === id ? 'on' : ''}" data-v="${id}">${n}</button>`).join('')}</div>
    <div class="reveal ${r.type === 'other' ? 'on' : ''}" data-ow><div class="field" style="margin:0"><label>Що саме</label><input type="text" data-ot value="${esc(r.title || '')}" placeholder="Напр. замінити дренажну помпу" maxlength="80"></div></div>
    <div class="row2"><div class="field"><label>Коли</label><input type="date" data-dt value="${r.date}"></div><div class="field"><label>Повторювати</label><select data-rp>${[[0, 'ні'], [6, 'кожні 6 міс'], [12, 'щороку'], [24, 'раз на 2 роки']].map(([v, n]) => `<option value="${v}" ${+r.rep === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <div class="chips" data-quickd style="margin:-4px 0 12px">${[[1, '+1 міс'], [6, '+6 міс'], [12, '+1 рік']].map(([m, n]) => `<button class="chip" data-m="${m}">${n}</button>`).join('')}</div>
    <div class="field"><label>Примітка</label><input type="text" data-nt value="${esc(r.note || '')}" placeholder="Напр. взяти R32, 2 блоки"></div>
    <button class="btn lime block" data-ok>${isNew ? 'Створити' : 'Зберегти'}</button>
    ${isNew ? '' : `<div class="row2" style="margin-top:8px"><button class="btn" data-done>✓ Виконано</button><button class="btn" data-cal>📅 У календар</button></div><button class="btn ghost block" style="margin-top:8px;color:var(--red)" data-del>Видалити</button>`}`);
  $('[data-tp]', sh).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; r.type = b.dataset.v; $$('[data-tp] .chip', sh).forEach(x => x.classList.toggle('on', x === b)); const t = remType(r.type); $('[data-rp]', sh).value = String(t[2]); const ow = $('[data-ow]', sh); ow.classList.toggle('on', r.type === 'other'); if (r.type === 'other') setTimeout(() => $('[data-ot]', sh).focus(), 250); };
  $('[data-quickd]', sh).onclick = e => { const b = e.target.closest('[data-m]'); if (b) $('[data-dt]', sh).value = addMonths(isoDay(), +b.dataset.m); };
  const read = () => { const cs = $('[data-c]', sh); if (cs) r.cid = cs.value; r.date = $('[data-dt]', sh).value || isoDay(); r.rep = +$('[data-rp]', sh).value; r.note = $('[data-nt]', sh).value.trim(); r.title = r.type === 'other' ? $('[data-ot]', sh).value.trim() : ''; };
  const done = msg => { save(); closeSheet(); if (after) after(); if (cur === 'cli') render.cli(); else render[cur](); const o = top(); if (o && o._redraw) o._redraw(); if (msg) toast(msg); };
  $('[data-ok]', sh).onclick = () => { read(); if (r.type === 'other' && !r.title) { toast('Напишіть, що саме треба зробити'); $('[data-ot]', sh).focus(); return; } if (isNew) S.rems.push(r); const cl = getCli(r.cid); if (cl) cl.upd = Date.now(); done(isNew ? 'Нагадування створено' : 'Збережено'); if (isNew) setTimeout(() => calSheet(r), 450); };
  const dn = $('[data-done]', sh); if (dn) dn.onclick = () => { read(); if (r.rep) { r.date = addMonths(isoDay(), r.rep); done(`Наступного разу: ${dmy(r.date)}`); } else { S.rems = S.rems.filter(x => x.id !== r.id); done('Виконано'); } };
  const cl = $('[data-cal]', sh); if (cl) cl.onclick = () => { read(); save(); calSheet(r); };
  const dl = $('[data-del]', sh); if (dl) dl.onclick = () => { S.rems = S.rems.filter(x => x.id !== r.id); done('Видалено'); };
}
function calSheet(r) {
  const c = getCli(r.cid) || { name: '' }, title = `${remTitle(r)}: ${c.name}`;
  const details = [c.phone, c.addr, r.note].filter(Boolean).join('\n');
  const d0 = r.date.replace(/-/g, ''), d1 = isoDay(new Date(new Date(r.date + 'T00:00').getTime() + 864e5)).replace(/-/g, '');
  const g = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${d0}/${d1}&details=${encodeURIComponent(details)}`;
  const sh = openSheet('Додати в календар телефона', `<p class="mute" style="font-size:13.5px;margin-top:0">Тоді телефон нагадає сам, навіть якщо застосунок закритий.</p>
    <a class="btn lime block" href="${esc(g)}" target="_blank" rel="noopener">Google Календар</a>
    <button class="btn block" style="margin-top:8px" data-ics>Файл .ics (будь-який календар)</button><button class="btn ghost block" style="margin-top:8px" data-close>Пізніше</button>`);
  $('[data-ics]', sh).onclick = () => {
    const esc2 = s => String(s).replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EkoKlimatPRO//UA', 'BEGIN:VEVENT', `UID:${r.id}@ekoklimat`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART;VALUE=DATE:${d0}`, `DTEND;VALUE=DATE:${d1}`, `SUMMARY:${esc2(title)}`, `DESCRIPTION:${esc2(details)}`,
      'BEGIN:VALARM', 'TRIGGER:-PT15H', 'ACTION:DISPLAY', `DESCRIPTION:${esc2(title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    saveBlob(`nagaduvannya-${r.date}.ics`, new Blob([ics], { type: 'text/calendar' }));
  };
}

/* ---------- експорт кошторису ---------- */
async function saveBlob(name, blob) {
  if (downloads) { try { await downloads.save({ filename: name, data: blob }); toast('Файл збережено'); return; } catch (e) { if (e && /declin|cancel|abort/i.test(String(e.code || e.message))) { toast('Скасовано'); return; } } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Файл збережено');
}
/* що показувати в документі — галочки запам'ятовуються для наступних кошторисів */
const EXP_OPTS = [['phone', 'Телефон клієнта', true], ['addr', 'Адреса', false], ['obj', "Назва об'єкта", false], ['groups', 'Розділити на роботи і матеріали', true], ['disc', 'Знижка', true], ['pre', 'Передоплата', true], ['note', 'Примітка', true]];
function expOpts() { const o = {}; S.expOpt = S.expOpt || {}; for (const [k, , d] of EXP_OPTS) o[k] = S.expOpt[k] === undefined ? d : !!S.expOpt[k]; return o; }
function expFilled(c, e) { return { phone: c.phone, addr: c.addr, obj: e.title, groups: new Set(e.lines.map(l => l.k || 'work')).size > 1 ? ' ' : '', disc: +e.disc ? fmt(e.disc, 1) + ' %' : '', pre: +e.pre ? money(e.pre) : '', note: e.note }; }
function exportSheet(c, e) {
  const o = expOpts(), f = expFilled(c, e);
  const sh = openSheet('Вивантажити кошторис', `<div class="expbox"><div class="flab" style="margin:0 0 6px">Показати в документі</div>
    ${EXP_OPTS.map(([k, n]) => `<label class="ckrow ${f[k] ? '' : 'off'}"><input type="checkbox" data-o="${k}" ${o[k] ? 'checked' : ''} ${f[k] ? '' : 'disabled'}><i class="ckb"></i><span>${n}</span><small>${f[k] ? esc(String(f[k]).slice(0, 22)) : 'не заповнено'}</small></label>`).join('')}
    <p class="mute" style="font-size:12.5px;margin:8px 2px 0">«Разом» і «До сплати» завжди рахуються з реальними знижкою і передоплатою, навіть якщо рядок приховано.</p></div>
    <button class="btn lime block" style="margin-top:12px" data-pdf>Зберегти PDF</button>
    <button class="btn block" style="margin-top:8px" data-doc>Зберегти Word</button>
    <button class="btn block" style="margin-top:8px" data-share>Надіслати текстом (Viber, Telegram)</button>`);
  sh.addEventListener('change', ev => { const x = ev.target.closest('[data-o]'); if (!x) return; S.expOpt = S.expOpt || {}; S.expOpt[x.dataset.o] = x.checked; save(); });
  $('[data-pdf]', sh).onclick = () => estPrint(c, e);
  $('[data-doc]', sh).onclick = () => estWord(c, e);
  $('[data-share]', sh).onclick = () => estShare(c, e);
}
function estDoc(c, e, word) {
  const t = estTotals(e), firm = S.firm || {}, fn = firm.name || 'EkoKlimatPRO', o = expOpts();
  const groups = ['eq', 'work', 'mat'].map(k => [k, e.lines.filter(l => (l.k || 'work') === k)]).filter(g => g[1].length);
  const num = v => fmt(+v || 0, 2);
  const showG = o.groups && groups.length > 1;
  let n = 0;
  const rows = groups.map(([k, ls]) => `${showG ? `<tr class="g"><td colspan="6">${KIND[k]}</td></tr>` : ''}${ls.map(l => `<tr><td>${++n}</td><td>${esc(l.n)}</td><td>${esc(l.u || 'шт')}</td><td class="r">${num(l.q)}</td><td class="r">${num(l.p)}</td><td class="r">${num((+l.q || 0) * (+l.p || 0))}</td></tr>`).join('')}`).join('');
  const sub = [fn, firm.phone].filter(Boolean).map(esc).join(', ');
  const meta = [`Клієнт: <b>${esc(c.name)}</b>${o.phone && c.phone ? ` <span>· ${esc(c.phone)}</span>` : ''}`, o.addr && c.addr ? `Адреса: <span>${esc(c.addr)}</span>` : '', o.obj && e.title ? `Об'єкт: <span>${esc(e.title)}</span>` : ''].filter(Boolean).join('<br>');
  const showD = o.disc && t.disc, showP = o.pre && t.pre;
  const tot = `${showD ? `<tr class="sm"><td>Сума</td><td class="r">${money(t.sum)}</td></tr><tr class="sm"><td>Знижка ${fmt(e.disc, 1)}%</td><td class="r">−${money(t.disc)}</td></tr>` : ''}<tr class="big"><td>РАЗОМ</td><td class="r">${money(t.total)}</td></tr>${showP ? `<tr class="sm"><td>Передоплата</td><td class="r">${money(t.pre)}</td></tr><tr class="big"><td>${t.due < 0 ? 'Переплата' : 'До сплати'}</td><td class="r">${money(Math.abs(t.due))}</td></tr>` : ''}`;
  const B = 'border:1px solid #c8c8cc';
  return `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>Кошторис — ${esc(c.name)}</title><style>
    @page{size:A4;margin:18mm 15mm}body{font-family:Arial,Helvetica,sans-serif;color:#111;font-size:12.5px;margin:0}
    .top{width:100%;border-collapse:collapse;margin-bottom:18px}.top td{border:0;padding:0;vertical-align:top}
    h1{font-size:26px;font-weight:700;margin:0 0 3px}.sub{color:#555;font-size:12.5px}.dt{text-align:right;color:#444;font-size:12.5px;padding-top:6px}
    .meta{margin:0 0 12px;line-height:1.65}.meta span{color:#555}
    table.t{width:100%;border-collapse:collapse}.t th,.t td{${B};padding:6px 7px;vertical-align:top}
    .t th{background:#e4e4e7;font-weight:700;text-align:left;font-size:12px}.t th.r,.t td.r{text-align:right;white-space:nowrap}
    .t tr.g td{background:#eef6e8;font-weight:700}
    .tot{width:38%;margin:16px 0 0 auto;border-collapse:collapse}.tot td{border:0;padding:3px 0;white-space:nowrap}.tot td.r{text-align:right}
    .tot .big td{font-size:15px;font-weight:700;padding-top:6px}.tot .sm td{color:#444;font-size:12px}
    .note{margin-top:18px;padding:9px 11px;background:#f6f6f7;border-left:3px solid #c8c8cc;white-space:pre-wrap}
  </style></head><body>
  <table class="top"><tr><td><h1>Кошторис</h1><div class="sub">${sub}</div></td><td class="dt">${dmy(e.date)}</td></tr></table>
  <div class="meta">${meta}</div>
  <table class="t"><thead><tr><th style="width:5%">№</th><th>Найменування</th><th style="width:9%">Од.</th><th class="r" style="width:11%">К-сть</th><th class="r" style="width:13%">Ціна</th><th class="r" style="width:15%">Сума</th></tr></thead><tbody>${rows}</tbody></table>
  <table class="tot" align="right">${tot}</table>
  ${o.note && e.note ? `<div class="note" style="clear:both">${esc(e.note)}</div>` : ''}
  </body></html>`;
}
const estFile = (c, e) => `koshtorys-${(c.name || 'klient').replace(/[^\wа-яіїєґ'-]+/gi, '_').slice(0, 30)}-${e.date}`;
function estPrint(c, e) {
  if (!e.lines.length) { toast('Кошторис порожній'); return; }
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); toast('У вікні друку оберіть «Зберегти як PDF»'); } catch (err) { saveBlob(estFile(c, e) + '.html', new Blob([estDoc(c, e)], { type: 'text/html' })); } setTimeout(() => f.remove(), 60000); };
  f.srcdoc = estDoc(c, e);
}
function estWord(c, e) {
  if (!e.lines.length) { toast('Кошторис порожній'); return; }
  const html = estDoc(c, e, true).replace('<html lang="uk">', '<html lang="uk" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">');
  saveBlob(estFile(c, e) + '.doc', new Blob(['﻿' + html], { type: 'application/msword' }));
}
async function estShare(c, e) {
  if (!e.lines.length) { toast('Кошторис порожній'); return; }
  const t = estTotals(e), o = expOpts(), f = S.firm || {};
  const L = [`Кошторис від ${dmy(e.date)}`, `Клієнт: ${c.name}${o.phone && c.phone ? ', ' + c.phone : ''}`];
  if (o.addr && c.addr) L.push('Адреса: ' + c.addr); if (o.obj && e.title) L.push("Об'єкт: " + e.title);
  L.push(''); e.lines.forEach((l, i) => L.push(`${i + 1}. ${l.n} — ${fmt(l.q, 2)} ${l.u || 'шт'} × ${money(l.p)} = ${money((+l.q || 0) * (+l.p || 0))}`));
  L.push(''); if (o.disc && t.disc) L.push(`Сума: ${money(t.sum)}`, `Знижка ${e.disc}%: −${money(t.disc)}`);
  L.push(`Разом: ${money(t.total)}`); if (o.pre && t.pre) L.push(`Передоплата: ${money(t.pre)}`, t.due < 0 ? `Переплата: ${money(-t.due)}` : `До сплати: ${money(t.due)}`);
  if (o.note && e.note) L.push('', e.note);
  L.push('', (f.name || 'EkoKlimatPRO') + (f.phone ? ' · ' + f.phone : ''));
  const txt = L.join('\n');
  try { if (navigator.share) { await navigator.share({ title: 'Кошторис', text: txt }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(txt); toast('Текст скопійовано — вставте в Viber/Telegram'); } catch (err) { openSheet('Текст кошторису', `<textarea readonly style="min-height:260px;font-size:13px">${esc(txt)}</textarea>`); }
}

function editFirm() {
  const f = S.firm || {};
  const sh = openSheet('Шапка кошторису', `<p class="mute" style="font-size:13.5px;margin-top:0">Друкується вгорі PDF і Word. Логотип EkoKlimatPRO — завжди.</p>
    <div class="field"><label>Назва / ПІБ (необов'язково)</label><input type="text" data-fn value="${esc(f.name || '')}" placeholder="EkoKlimatPRO"></div>
    <div class="field"><label>Телефон</label><input type="tel" data-fp value="${esc(f.phone || '')}" placeholder="+380…"></div><button class="btn lime block" data-ok>Зберегти</button>`);
  $('[data-ok]', sh).onclick = () => { S.firm = { name: $('[data-fn]', sh).value.trim(), phone: $('[data-fp]', sh).value.trim() }; save(); closeSheet(); drawCliBody(); toast('Збережено'); };
}
function mergeClients(d) {
  for (const c of d.clients || []) { const i = S.clients.findIndex(x => x.id === c.id); if (i < 0) S.clients.push(c); else if ((c.upd || 0) > (S.clients[i].upd || 0)) S.clients[i] = c; }
  for (const r of d.rems || []) if (!S.rems.some(x => x.id === r.id)) S.rems.push(r);
  if (Array.isArray(d.price)) { const pr = getPrice(); for (const it of d.price) { const i = pr.findIndex(x => x.id === it.id || (x.n === it.n && x.d === it.d)); if (i < 0) pr.push(it); else if (it.p != null) pr[i].p = it.p; } }
}

/* делеговані кліки */
document.addEventListener('click', e => {
  const t = e.target;
  const c = t.closest('[data-cli]'); if (c && !t.closest('.sheet[data-cli]') ) { openClient(c.dataset.cli); return; }
  const r = t.closest('[data-rem]'); if (r) { const rm = S.rems.find(x => x.id === r.dataset.rem); if (rm) editRem(rm, null, () => { const o = top(); if (o && o._redraw) o._redraw(); }); return; }
  if (t.closest('[data-allrem]')) { cliTab = 'rem'; go('cli'); return; }
  if (t.closest('[data-newcli]')) { editClient(null); return; }
  if (t.closest('[data-newrem]')) { editRem(null); return; }
  if (t.closest('[data-newprice]')) { editPrice(null); return; }
  const pe = t.closest('[data-pedit]'); if (pe) { editPrice(getPrice().find(x => x.id === pe.dataset.pedit)); return; }
  if (t.closest('[data-firm]')) { editFirm(); return; }
  if (t.closest('[data-gohome]')) { go('home'); return; }
  const wm = t.closest('[data-wm]'); if (wm && !t.closest('select')) { openWModel(wm.dataset.wm); return; }
});
document.addEventListener('input', e => { const p = e.target.closest('[data-pp]'); if (p) { const it = getPrice().find(x => x.id === p.dataset.pp); const v = num(p.value); it.p = isFinite(v) ? v : null; save(); } });

/* ---------- фото і відео клієнта: лише на цьому пристрої (IndexedDB, окрема база) ---------- */
let mdb = null;
const mdbOpen = () => mdb ? Promise.resolve(mdb) : new Promise(res => { try { const r = indexedDB.open('eks-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => res(mdb = r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
const mediaPut = (k, blob) => mdbOpen().then(db => new Promise((res, rej) => { if (!db) return rej(new Error('no db')); const tx = db.transaction('m', 'readwrite'); tx.objectStore('m').put(blob, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }));
const mediaGet = k => mdbOpen().then(db => new Promise(res => { if (!db) return res(null); const rq = db.transaction('m').objectStore('m').get(k); rq.onsuccess = () => res(rq.result || null); rq.onerror = () => res(null); }));
const mediaDel = k => mdbOpen().then(db => { if (db) db.transaction('m', 'readwrite').objectStore('m').delete(k); });
const murl = new Map();
async function mediaURL(k) { if (murl.has(k)) return murl.get(k); const b = await mediaGet(k); if (!b) return null; const u = URL.createObjectURL(b); murl.set(k, u); return u; }
/* фото стискаємо до 1600 px — у кишені телефона місце не безкінечне */
function shrinkImage(file) {
  return new Promise(res => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); cv.toBlob(b => res(b || file), 'image/jpeg', .84); };
    im.onerror = () => { URL.revokeObjectURL(u); res(file); };
    im.src = u;
  });
}
const mb = n => n > 1048576 ? fmt(n / 1048576, 1) + ' МБ' : fmt(n / 1024, 0) + ' КБ';
function mediaTab(c, box, redraw) {
  const vids = c.media.filter(m => m.t === 'vid').length, size = c.media.reduce((a, m) => a + (m.size || 0), 0);
  box.innerHTML = `<div class="madd"><button class="btn lime" data-mcam>📷 Зняти</button><button class="btn" data-mpick>🖼 З галереї</button></div>
    ${c.media.length ? `<div class="mgrid">${c.media.map((m, i) => `<button class="mtile" data-mi="${m.id}" style="animation-delay:${i * 30}ms" aria-label="${m.t === 'vid' ? 'Відео' : 'Фото'}">${m.t === 'vid' ? '<video muted playsinline preload="metadata"></video><span class="vb">▶</span>' : '<img alt="">'}</button>`).join('')}</div>
      <div class="mstat">${c.media.length - vids} фото${vids ? ` · ${vids} відео` : ''} · ${mb(size)} · зберігаються тільки на цьому телефоні</div>`
    : `<div class="wph">Фото щитка, траси, місця під блок, відео роботи обладнання — усе в картці клієнта.<br><small>Файли зберігаються тільки на цьому пристрої і не потрапляють в експорт.</small></div>`}`;
  for (const m of c.media) mediaURL(c.id + ':' + m.id).then(u => { const el = $(`[data-mi="${m.id}"] ${m.t === 'vid' ? 'video' : 'img'}`, box); if (el && u) el.src = u + (m.t === 'vid' ? '#t=0.5' : ''); });
  const pick = cap => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*,video/*'; i.multiple = !cap; if (cap) i.capture = 'environment'; i.onchange = () => addMedia(c, [...i.files], redraw); i.click(); };
  $('[data-mcam]', box).onclick = () => pick(true);
  $('[data-mpick]', box).onclick = () => pick(false);
  box.onclick = e => { const b = e.target.closest('[data-mi]'); if (b) openMedia(c, b.dataset.mi, redraw); };
}
async function addMedia(c, files, redraw) {
  if (!files.length) return;
  toast(files.length > 1 ? `Зберігаю ${files.length} файли…` : 'Зберігаю…');
  let ok = 0;
  for (const f of files) {
    const vid = f.type.startsWith('video'), blob = vid ? f : await shrinkImage(f), id = uid();
    if (vid && f.size > 300 * 1048576) { toast('Відео більше 300 МБ — обріжте його'); continue; }
    try { await mediaPut(c.id + ':' + id, blob); c.media.push({ id, t: vid ? 'vid' : 'img', date: isoDay(), size: blob.size }); ok++; } catch (e) { toast('Не вдалося зберегти: замало місця на пристрої'); break; }
  }
  if (ok) { c.upd = Date.now(); save(); toast(ok > 1 ? `Додано: ${ok}` : 'Додано'); }
  redraw();
}
async function openMedia(c, mid, redraw) {
  const m = c.media.find(x => x.id === mid); if (!m) return;
  const k = c.id + ':' + m.id, u = await mediaURL(k);
  if (!u) { toast('Файл не знайдено на цьому пристрої'); return; }
  const sh = openSheet(`${m.t === 'vid' ? 'Відео' : 'Фото'} · ${dmy(m.date)}`, `<div class="mview">${m.t === 'vid' ? `<video src="${u}" controls playsinline autoplay></video>` : `<img src="${u}" alt="">`}</div>
    <div class="row2" style="margin-top:12px"><button class="btn" data-msh>Надіслати</button><button class="btn ghost" style="color:var(--red)" data-mdel>Видалити</button></div>`, { full: true });
  $('[data-msh]', sh).onclick = async () => {
    const b = await mediaGet(k), f = new File([b], `${c.name}-${m.date}.${m.t === 'vid' ? (b.type.split('/')[1] || 'mp4') : 'jpg'}`, { type: b.type });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: c.name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    saveBlob(f.name, b);
  };
  $('[data-mdel]', sh).onclick = () => confirmBox(`Видалити ${m.t === 'vid' ? 'відео' : 'фото'} з телефона?`, 'Видалити', () => { mediaDel(k); if (murl.has(k)) { URL.revokeObjectURL(murl.get(k)); murl.delete(k); } c.media = c.media.filter(x => x.id !== mid); save(); closeSheet(); redraw(); toast('Видалено'); });
}
