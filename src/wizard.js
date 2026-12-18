/* ================= Підбір системи (SUN) =================
   Покроковий майстер: мета → прилади → години → споживання → фази → бренд → підсумок.
   Формули ті самі, що в калькуляторах «Інвертор», «Акумулятори», «Потужність СЕС», «Стрінги», «Автомат». */
/* назва, Вт, пуск ×, частка часу роботи (для енергії АКБ: холодильник працює ~40 % часу, чайник — хвилини) */
const WZ_APPL = [
  ['Холодильник', 150, 4.5, 0.4], ['Морозильна камера', 150, 4.5, 0.4], ['Освітлення', 200, 1, 1], ['Роутер, ТВ, ноутбук', 250, 1, 1],
  ['Насос котла', 100, 3, 1], ['Газовий котел (електроніка)', 150, 1, 1], ['Насос свердловини', 1100, 2.5, 0.15], ['Пральна машина', 800, 2.5, 0.3],
  ['Мікрохвильова піч', 1000, 1, 0.05], ['Чайник', 2000, 1, 0.05], ['Бойлер', 2000, 1, 0.3], ['Кондиціонер', 1500, 3, 0.6],
  ['Електроплита', 2000, 1, 0.3], ['Комп\'ютер', 300, 1, 1]
];
const WZ_DEF = { goal: 'both', on: { 'Холодильник': 1, 'Освітлення': 1, 'Роутер, ТВ, ноутбук': 1, 'Насос котла': 1 }, w: {}, own: [], h: 8, mon: 300, ph: 1, brand: 'deye', panel: 'longi-lr7-54hvb-485m', inv: '', bat: '' };
const WZ_GOALS = [['res', '🔋', 'Світло під час відключень', 'Резерв: холодильник, світло, котел працюють, коли мережі немає'], ['eco', '💸', 'Економія на рахунках', 'Сонце покриває споживання, менше платити за світло'], ['both', '⚡', 'І те, і те', 'Резерв при відключеннях + економія']];
const WZ_BRANDS = [['deye', 'Deye'], ['foxess', 'FoxESS'], ['luxpower', 'LuxPower'], ['huawei', 'Huawei'], ['solis', 'Solis'], ['any', 'Будь-який']];
const wzState = () => (S.wiz = Object.assign({}, WZ_DEF, S.wiz || {}));
const wzSteps = st => ['goal', ...(st.goal !== 'eco' ? ['appl', 'hours'] : []), ...(st.goal !== 'res' ? ['mon'] : []), 'ph', 'brand'];
function wzLoads(st) {
  const rows = [...WZ_APPL.map(a => ({ n: a[0], w: st.w[a[0]] ?? a[1], k: a[2], d: a[3] })), ...st.own.map(o => ({ n: o.n, w: o.w, k: 1, d: 0.5, own: 1 }))];
  return rows.filter(r => (st.on[r.n] || 0) > 0).map(r => Object.assign(r, { q: st.on[r.n] }));
}
const peakMul = f => { const m = String(f.peak || '').match(/(\d+(?:[.,]\d+)?)\s*×/); return m ? num(m[1]) : null; };
function wzStrRange(p, v) {
  if (!p || !v || !p.f.voc || !v.f.vmax) return null;
  const kv = (p.f.kVoc ?? -0.28) / 100, kp = (p.f.kPmax ?? -0.35) / 100, vmp = p.f.vmp || p.f.voc * 0.82;
  const vocC = p.f.voc * (1 + kv * (REGION.tMin - 25)), vmpH = vmp * (1 + kp * (REGION.tMaxCell - 25));
  const vlim = Math.min(v.f.vmax, p.f.vsys || Infinity);
  return { nmax: Math.floor(vlim / vocC), nmin: Math.ceil(Math.max(v.f.mpptMin || 0, v.f.vstart || 0) / vmpH) };
}
/* діапазон напруги АКБ інвертора: «40–60» → [40, 60] */
const batRange = f => { const n = String(f.batV || '').match(/\d+(?:[.,]\d+)?/g); return n && n.length ? [num(n[0]), num(n[n.length - 1])] : null; };
const is24 = m => { const r = batRange(m.f); return !!r && r[1] < 35; };
function wzBats(inv) {
  const rg = batRange(inv.f);
  /* HV-модуль: серія *-hv, напруга > 100 В, або фірмовий модуль без вказаної напруги (FoxESS, Huawei LUNA) */
  const hvB = b => /hv/.test(b.series || '') || (b.f.vnom || 0) > 100 || (!b.f.vnom && !['deye', 'pylontech'].includes(b.brand)) || /послідовно|HV-стек|високовольт/i.test(`${b.f.mount || ''} ${b.note || ''}`);
  /* LV-інвертор: лише АКБ з відомою напругою в його діапазоні. HV: лише HV-модулі того ж бренду (стек звіряти з даташитом) */
  const all = allModels().filter(m => m.type === 'bat' && m.f.kwh && (inv.bat === 'LV'
    ? !hvB(m) && m.f.vnom && (!rg || (m.f.vnom >= rg[0] - 1 && m.f.vnom <= rg[1] + 1))
    : inv.bat === 'HV' ? hvB(m) && m.brand === inv.brand : true));
  const comp = allCompat().filter(c => c.inv === inv.series && c.st !== 'no').map(c => getModel(c.bat)).filter(b => b && all.includes(b));
  if (comp.length) return { list: comp, how: 'зі списку сумісності інвертора' };
  const hv = b => /hv/.test(b.series || '') || (b.f.vnom || 0) > 100;
  const same = all.filter(b => b.brand === inv.brand && (inv.bat === 'HV' ? hv(b) || !b.f.vnom : !hv(b)));
  if (same.length) return { list: same, how: 'того ж бренду — перевірте список сумісності' };
  if (inv.bat === 'LV') return { list: all.filter(b => b.f.vnom && b.f.vnom < 70 && b.brand !== 'huawei'), how: 'LV 48 В — обов\'язково перевірте список сумісності інвертора' };
  return { list: [], how: '' };
}
function wzCalc(st) {
  const why = [], warn = [];
  const loads = st.goal === 'eco' ? [] : wzLoads(st);
  const P = loads.reduce((a, r) => a + r.w * r.q, 0);
  const big = loads.reduce((a, r) => r.w * (r.k - 1) > a.s ? { s: r.w * (r.k - 1), n: r.n } : a, { s: 0, n: '' });
  const peak = P + big.s, avg = loads.reduce((a, r) => a + r.w * r.q * r.d, 0);
  const yr = REGION.monthly.reduce((a, b) => a + b, 0);
  const pvNeed = st.goal === 'res' ? 0 : st.mon * 12 / yr;
  const acNeed = Math.max(P * 1.25 / 1000, pvNeed / 1.3);
  if (P) why.push(`Прилади разом: ${fmt(P / 1000, 2)} кВт. З запасом 25 % → інвертор від ${fmt(P * 1.25 / 1000, 1)} кВт.`);
  if (big.s) why.push(`Найбільший пуск — ${big.n}: на мить +${fmt(big.s / 1000, 1)} кВт, пік ${fmt(peak / 1000, 1)} кВт. Інвертор має витримати пік.`);
  if (pvNeed) why.push(`Споживання ${fmt(st.mon, 0)} кВт·год/міс × 12 ÷ ${fmt(yr, 0)} (виробіток 1 кВт за рік) = ${fmt(pvNeed, 2)} кВт панелей.`);
  /* інвертор */
  const isHyb = m => m.hybrid === 'Гібрид';
  const fits = m => {
    const f = m.f; if (!f.acKw || f.acKw + 1e-9 < acNeed) return false;
    const mul = peakMul(f); if (peak && mul && f.acKw * mul * 1000 < peak) return false;
    if (pvNeed && f.pvKw && f.pvKw < pvNeed * 0.8) return false;
    return true;
  };
  const invs = allModels().filter(m => m.type === 'inv' && m.phase === st.ph && (st.goal === 'eco' || isHyb(m)) && (st.brand === 'any' || m.brand === st.brand) && fits(m))
    .sort((a, b) => (is24(a) ? 1 : 0) - (is24(b) ? 1 : 0) || a.f.acKw - b.f.acKw || (a.status === 'Продається' ? 0 : 1) - (b.status === 'Продається' ? 0 : 1) ||(isHyb(a) ? 0 : 1) - (isHyb(b) ? 0 : 1) || (b.v ? 1 : 0) - (a.v ? 1 : 0) || (a.brand === 'deye' ? 0 : 1) - (b.brand === 'deye' ? 0 : 1));
  const inv = invs.find(m => m.id === st.inv) || invs[0];
  const res = { st, P, peak, avg, pvNeed, acNeed, loads, inv, alts: invs.filter(m => m !== inv).slice(0, 4), why, warn };
  if (!inv) return res;
  why.push(`Інвертор ${inv.f.acKw} кВт — найменший у каталозі ${st.brand === 'any' ? '' : brandName(st.brand) + ' '}(${st.ph} ${st.ph === 1 ? 'фаза' : 'фази'}), що проходить за потужністю${pvNeed && inv.f.pvKw ? ' і входом для панелей' : ''}.`);
  const mul = peakMul(inv.f);
  if (peak && !mul && inv.f.acKw * 1500 < peak) warn.push('Пікову потужність інвертора звірте з даташитом — пуск може не витягнути.');
  /* АКБ */
  if (st.goal !== 'eco' && avg > 0) {
    const bl = wzBats(inv), b = bl.list.find(x => x.id === st.bat) || bl.list[0];
    res.batList = bl.list; res.batHow = bl.how;
    if (b) {
      const dod = (b.f.dod || 90) / 100, need = avg * st.h / 1000 / dod / 0.93;
      const ne = Math.ceil(need / b.f.kwh);
      const v = b.f.vnom || 51.2, I = peak / (v * 0.95) / 0.93, ni = b.f.aRec && v < 100 ? Math.ceil(I / b.f.aRec) : 0;
      const n = Math.max(ne, ni, 1), hrs = n * b.f.kwh * dod * 0.93 / (avg / 1000);
      Object.assign(res, { bat: b, batN: n, batNeed: need, batHrs: hrs });
      why.push(`Середнє навантаження при відключенні ≈ ${fmt(avg / 1000, 2)} кВт (холодильник, насоси працюють не весь час). × ${st.h} год ÷ DoD ${Math.round(dod * 100)} % ÷ ККД 93 % = ${fmt(need, 1)} кВт·год.`);
      why.push(`АКБ ${b.model} по ${fmt(b.f.kwh, 2)} кВт·год → ${ne} шт. за енергією${ni > ne ? `, але за струмом пуску треба ${ni} шт.` : ''}.`);
      if (b.f.par && n > b.f.par) warn.push(`Модулів ${n}, а в паралель — до ${b.f.par}. Потрібна інша АКБ або менше годин.`);
      if (bl.how && bl.how !== 'зі списку сумісності інвертора') warn.push(`АКБ підібрано ${bl.how}.`);
    } else warn.push('У каталозі немає АКБ для цього інвертора — оберіть за списком сумісності виробника.');
  }
  /* панелі */
  const panels = allModels().filter(m => m.type === 'pv' && m.f.pmax);
  const p = panels.find(m => m.id === st.panel) || panels[0];
  let pvKw = st.goal === 'res' ? inv.f.acKw : pvNeed;
  if (st.goal === 'res') why.push(`Панелі ≈ потужності інвертора (${inv.f.acKw} кВт) — щоб за день зарядити АКБ і живити будинок.`);
  if (inv.f.pvKw && pvKw > inv.f.pvKw) { warn.push(`Потрібно ${fmt(pvKw, 1)} кВт панелей, а інвертор приймає до ${inv.f.pvKw} кВт — обмежено входом інвертора.`); pvKw = inv.f.pvKw; }
  if (p && pvKw > 0) {
    let n = Math.ceil(pvKw * 1000 / p.f.pmax);
    const r = wzStrRange(p, inv);
    let strTxt = '';
    if (r) {
      if (r.nmin > r.nmax) warn.push(`Панель ${p.model} не підходить до цього інвертора за напругою: мінімум ${r.nmin}, максимум ${r.nmax} у стрінгу.`);
      if (n < r.nmin) { strTxt = `1 стрінг: мінімум ${r.nmin} шт. для старту MPPT`; warn.push(`Для старту MPPT потрібно щонайменше ${r.nmin} панелей у стрінгу — додано до ${r.nmin}.`); n = r.nmin; }
      else if (n <= r.nmax) strTxt = `1 стрінг по ${n} шт.`;
      else {
        const k = Math.ceil(n / r.nmax), per = Math.ceil(n / k);
        if (per * k !== n) { why.push(`Округлено до ${per * k} панелей, щоб стрінги були однакові (${k} × ${per}).`); n = per * k; }
        strTxt = `${k} стрінги по ${per} шт.`;
        if (per < r.nmin) warn.push(`У стрінгу ${per} шт. — менше за мінімум ${r.nmin} для старту MPPT. Додайте панелей або змініть розклад.`);
        const slots = String(inv.f.strings || '').split(/[+/]/).map(num).filter(isFinite).reduce((a, b) => a + b, 0) || inv.f.mppt || 0;
        if (slots && k > slots) warn.push(`Стрінгів ${k}, а входів у інвертора ${slots} — потрібен інший розклад.`);
      }
      why.push(`Стрінг: від ${r.nmin} до ${r.nmax} панелей ${p.model} (мороз ${REGION.tMin} °C, спека ${REGION.tMaxCell} °C на комірці).`);
    }
    const kw = n * p.f.pmax / 1000;
    Object.assign(res, { panel: p, panels, pvN: n, pvKw: kw, pvGen: kw * yr, strTxt });
    why.push(`Панелей: ${fmt(pvKw * 1000, 0)} Вт ÷ ${p.f.pmax} Вт однієї = ${n} шт. З більшими панелями штук буде менше — сумарна потужність та сама.`);
  }
  /* автомат */
  const T = st.ph === 1 ? BRK1 : BRK3, br = T.find(x => x[0] >= inv.f.acKw * 1000);
  if (br) res.brk = br;
  return res;
}
const wzName = m => m ? `${brandName(m.brand)} ${m.model}` : '—';

function wzStepHTML(st, step) {
  if (step === 'goal') return `<h3 class="wz-q">Що потрібно клієнту?</h3><div class="wz-opts">${WZ_GOALS.map(([k, i, t, s]) => `<button class="wz-opt ${st.goal === k ? 'on' : ''}" data-goal="${k}"><span class="wi">${i}</span><span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>`;
  if (step === 'appl') {
    const rows = [...WZ_APPL.map(a => ({ n: a[0], w: st.w[a[0]] ?? a[1] })), ...st.own.map(o => ({ n: o.n, w: o.w, own: 1 }))];
    return `<h3 class="wz-q">Що має працювати, коли немає світла?</h3><p class="wz-s">Позначте прилади. Потужність і кількість можна змінити.</p>
      <div class="wz-appl">${rows.map(r => { const q = st.on[r.n] || 0; return `<div class="wz-ap ${q ? 'on' : ''}${r.own ? ' own' : ''}" data-ap="${esc(r.n)}"><button class="wz-ck" data-apt aria-label="Обрати">${ICON.check}</button><span class="wz-an" data-apt>${esc(r.n)}</span>
        <label class="wz-w"><input type="number" inputmode="decimal" value="${r.w}" data-apw><i>Вт</i></label>
        <span class="wz-qty"><button data-apq="-1" aria-label="Менше">−</button><b>${q || 0}</b><button data-apq="1" aria-label="Більше">+</button></span>${r.own ? `<button class="wz-x" data-apdel aria-label="Прибрати">×</button>` : ''}</div>`; }).join('')}</div>
      <div class="wz-own"><input type="text" data-ownn placeholder="Свій прилад"><input type="number" inputmode="decimal" data-ownw placeholder="Вт"><button class="btn" data-ownadd>+</button></div>
      <div class="wz-sum" data-apsum></div>`;
  }
  if (step === 'hours') return `<h3 class="wz-q">Скільки годин треба протриматися без світла?</h3><div class="wz-chips">${[4, 6, 8, 12, 24].map(h => `<button class="chip ${st.h === h ? 'on' : ''}" data-h="${h}">${h} год</button>`).join('')}</div>
    <div class="field" style="margin-top:12px"><label>Або своє число, год</label><input type="number" inputmode="decimal" data-hv value="${st.h}"></div><p class="wz-s">Типово для графіків відключень — 4–8 год. Для «блекауту на добу» — 12–24.</p>`;
  if (step === 'mon') return `<h3 class="wz-q">Скільки світла витрачає будинок за місяць?</h3><div class="field"><label>Споживання, кВт·год на місяць</label><input type="number" inputmode="decimal" data-mon value="${st.mon}"></div>
    <p class="wz-s">Беріть з рахунку за світло або з особистого кабінету обленерго — краще середнє за рік. Орієнтир: квартира 150–250, будинок 300–600, будинок з електроопаленням — 800+.</p>`;
  if (step === 'ph') return `<h3 class="wz-q">Яка мережа в будинку?</h3><div class="wz-opts two">${[[1, '1 фаза', '230 В, один провід фази'], [3, '3 фази', '400 В, три фази']].map(([k, t, s]) => `<button class="wz-opt ${st.ph === k ? 'on' : ''}" data-ph="${k}"><span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>
    <div class="note" style="font-size:13.5px;margin-top:12px"><b>Не знаєте?</b> Подивіться на ввідний автомат у щитку: одинарний (1–2 полюси) — 1 фаза, широкий на 3–4 полюси — 3 фази.</div>`;
  if (step === 'brand') return `<h3 class="wz-q">Інвертор якого бренду?</h3><div class="wz-chips">${WZ_BRANDS.map(([k, n]) => `<button class="chip ${st.brand === k ? 'on' : ''}" data-br="${k}">${n}</button>`).join('')}</div><p class="wz-s">Deye — основний. «Будь-який» — підбере найменший підходящий з усього каталогу.</p>`;
  return '';
}
function wzResultHTML(r) {
  const st = r.st;
  if (!r.inv) return `<div class="warnbox">Під такі умови в каталозі немає інвертора${st.brand !== 'any' ? ' ' + brandName(st.brand) : ''}. Спробуйте «Будь-який» бренд, 3 фази або зменшіть навантаження.</div>`;
  const line = (lbl, m, big, sub, extra = '') => `<div class="wz-res"><div class="wl">${lbl}</div><button class="wz-m" ${m ? `data-m="${esc(m.id)}"` : ''}><span class="thumb">${m ? thumb(m) : ''}</span><span><b>${big}</b><small>${sub}</small></span></button>${extra}</div>`;
  const alts = r.alts.length ? `<details class="more wz-more"><summary>Інші інвертори (${r.alts.length})</summary><div class="wz-alts">${r.alts.map(m => `<button class="chip sm" data-inv="${esc(m.id)}">${esc(wzName(m))} · ${m.f.acKw} кВт</button>`).join('')}</div></details>` : '';
  const bo = (r.batList || []).filter(b => b !== r.bat).slice(0, 5);
  const batSel = bo.length ? `<details class="more wz-more"><summary>Інша АКБ (${bo.length})</summary><div class="wz-alts">${bo.map(b => `<button class="chip sm" data-bat="${esc(b.id)}">${esc(wzName(b))}</button>`).join('')}</div></details>` : '';
  const pSel = r.panels ? `<div class="field" style="margin:8px 0 0"><label>Панель</label><select data-panel>${r.panels.map(m => `<option value="${esc(m.id)}" ${m === r.panel ? 'selected' : ''}>${esc(wzName(m))} · ${m.f.pmax} Вт</option>`).join('')}</select></div>` : '';
  return `<div class="wz-head"><span class="badge lime">Підсумок</span><b>${WZ_GOALS.find(g => g[0] === st.goal)[2]}</b></div>
    ${line('Інвертор', r.inv, wzName(r.inv), `${r.inv.f.acKw} кВт · ${st.ph === 1 ? '1 фаза' : '3 фази'} · ${esc(r.inv.hybrid || '')}${r.inv.bat ? ' · АКБ ' + r.inv.bat : ''}`, alts)}
    ${r.bat ? line('Акумулятори', r.bat, `${r.batN} × ${esc(r.bat.model)}`, `${fmt(r.batN * r.bat.f.kwh, 1)} кВт·год · вистачить ≈ ${fmt(r.batHrs, 0)} год`, batSel) : ''}
    ${r.panel ? line('Панелі', r.panel, `${r.pvN} × ${r.panel.f.pmax} Вт = ${fmt(r.pvKw, 2)} кВт`, `${esc(r.strTxt || '')}${r.strTxt ? ' · ' : ''}≈ ${fmt(r.pvGen, 0)} кВт·год на рік`, pSel) : ''}
    ${r.brk ? `<div class="wz-res"><div class="wl">Автомат і кабель на лінію інвертора</div><div class="wz-kv"><span>Автомат<b>${r.brk[1]} А</b></span><span>Мідь<b>${r.brk[2]} мм²</b></span><span>Алюміній<b>${r.brk[3]} мм²</b></span></div></div>` : ''}
    ${r.warn.length ? `<div class="warnbox" style="font-size:13.5px;margin-top:10px">${r.warn.map(esc).join('<br>')}</div>` : ''}
    <details class="hint wz-why" open><summary><i>?</i>Чому саме так</summary><div class="hb"><ul>${r.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p class="mute">Це оцінка для розмови з клієнтом, а не проєкт. Остаточне рішення — після огляду об'єкта.</p></div></details>
    <div class="wz-act"><button class="btn lime" data-tocli>👤 Додати клієнту</button><button class="btn" data-cview>🖥 Для клієнта</button><button class="btn ghost" data-edit>✎ Змінити відповіді</button></div>`;
}
/* текст підбору для картки клієнта і вигляд «для клієнта» */
function wzSummary(r) {
  const st = r.st, L = [];
  L.push('Мета: ' + WZ_GOALS.find(g => g[0] === st.goal)[2]);
  if (r.inv) L.push(`Інвертор: ${wzName(r.inv)} (${r.inv.f.acKw} кВт, ${st.ph} ф.)`);
  if (r.bat) L.push(`АКБ: ${r.batN} × ${r.bat.model} = ${fmt(r.batN * r.bat.f.kwh, 1)} кВт·год (≈ ${fmt(r.batHrs, 0)} год резерву)`);
  if (r.panel) L.push(`Панелі: ${r.pvN} × ${r.panel.model} = ${fmt(r.pvKw, 2)} кВт${r.strTxt ? ', ' + r.strTxt : ''}`);
  if (r.brk) L.push(`Автомат ${r.brk[1]} А, мідь ${r.brk[2]} мм²`);
  if (r.loads.length) L.push('Прилади: ' + r.loads.map(x => `${x.n}${x.q > 1 ? ' ×' + x.q : ''} (${x.w} Вт)`).join(', '));
  if (st.goal !== 'res') L.push(`Споживання: ${fmt(st.mon, 0)} кВт·год/міс`);
  return L;
}
function wzClientView(r) {
  const st = r.st, cv = { items: [] };
  if (r.bat) cv.items.push(['🔋', `Світло без мережі ≈ ${fmt(r.batHrs, 0)} год`, `Акумулятори ${fmt(r.batN * r.bat.f.kwh, 1)} кВт·год`]);
  if (r.panel) cv.items.push(['☀️', `${r.pvN} сонячних панелей · ${fmt(r.pvKw, 1)} кВт`, `≈ ${fmt(r.pvGen, 0)} кВт·год на рік${st.goal !== 'res' ? ` · це ≈ ${fmt(Math.min(100, r.pvGen / (st.mon * 12) * 100), 0)} % вашого споживання` : ''}`]);
  if (r.inv) cv.items.push(['⚡', `Інвертор ${r.inv.f.acKw} кВт`, `${wzName(r.inv)} · до ${fmt(r.inv.f.acKw, 1)} кВт одночасно`]);
  if (r.loads.length) cv.items.push(['🏠', 'При відключенні працюватимуть', r.loads.map(x => x.n).join(', ')]);
  return cv;
}
function openClientView(cv, title = 'Ваша сонячна станція') {
  openSheet(title, `<div class="cv">${cv.items.map(([i, b, s], k) => `<div class="cv-it" style="animation-delay:${k * 80}ms"><span class="cvi">${i}</span><span><b>${esc(b)}</b><small>${esc(s)}</small></span></div>`).join('')}
    <p class="mute" style="font-size:13px;margin-top:14px">Попередній розрахунок. Точний склад і розміщення — після огляду об'єкта майстром EkoKlimatPRO.</p></div>`, { full: true });
}
/* вибір клієнта: існуючий або новий */
function pickClient(onPick, title = 'Додати клієнту') {
  const sh = openSheet(title, `<div class="search" style="margin-bottom:10px">${ICON.search}<input type="search" data-pq placeholder="Ім'я або телефон"></div><div data-pl></div>
    <div class="sec"><h3>Новий клієнт</h3></div><div class="field"><label>Ім'я</label><input type="text" data-nn placeholder="Іван Петренко"></div>
    <div class="field"><label>Телефон</label><input type="tel" data-np inputmode="tel" placeholder="+380…"></div><button class="btn lime block" data-ncr>Створити і додати</button>`, { full: true });
  const draw = () => {
    const q = $('[data-pq]', sh).value.trim().toLowerCase();
    const list = S.clients.filter(c => !q || `${c.name} ${c.phone} ${c.addr}`.toLowerCase().includes(q)).sort((a, b) => (b.upd || 0) - (a.upd || 0));
    $('[data-pl]', sh).innerHTML = list.length ? list.slice(0, 40).map(c => `<button class="cli" data-pc="${c.id}"><span class="av">${esc(initials(c.name))}</span><span style="min-width:0"><b>${esc(c.name)}</b><small>${esc(c.phone || c.addr || '')}</small></span></button>`).join('') : `<p class="mute" style="font-size:13.5px">${S.clients.length ? 'Нікого не знайдено.' : 'Клієнтів ще немає — створіть нижче.'}</p>`;
  };
  $('[data-pq]', sh).addEventListener('input', draw); draw();
  $('[data-pl]', sh).onclick = e => { const b = e.target.closest('[data-pc]'); if (!b) return; const c = getCli(b.dataset.pc); closeSheet(); onPick(c); };
  $('[data-ncr]', sh).onclick = () => {
    const name = $('[data-nn]', sh).value.trim(); if (!name) { toast('Вкажіть ім\'я'); return; }
    const c = { id: uid(), name, phone: $('[data-np]', sh).value.trim(), addr: '', note: '', eq: [], ests: [], upd: Date.now() };
    S.clients.push(c); save(); closeSheet(); onPick(c);
  };
}
function addPick(c, pick) {
  c.picks = c.picks || []; c.picks.unshift(Object.assign({ id: uid(), date: isoDay() }, pick)); c.upd = Date.now(); save();
  const sh = openSheet('Додано', `<p style="margin-top:0">Збережено в картці <b>${esc(c.name)}</b> → Огляд → «Підбір / побажання».</p><div class="row2"><button class="btn" data-close>Закрити</button><button class="btn lime" data-oc>Відкрити клієнта</button></div>`);
  $('[data-oc]', sh).onclick = () => { closeSheet(); cTab = 'info'; openClient(c.id); };
  if (cur === 'cli') drawCliBody();
}

CALC.sys = () => {
  const st = wzState(); let i = 0, dir = 1, last = null;
  const sh = openSheet('Підбір системи', `<div class="wz-prog" data-prog></div><div class="wz-body" data-wb></div><div class="wz-nav" data-nav></div>`, { full: true });
  const steps = () => wzSteps(st);
  const draw = () => {
    const ss = steps(), done = i >= ss.length, wb = $('[data-wb]', sh);
    $('[data-prog]', sh).innerHTML = ss.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}"></i>`).join('') + `<i class="${done ? 'c' : ''}"></i>`;
    wb.style.setProperty('--d', dir); wb.classList.remove('in'); wb.offsetHeight; wb.classList.add('in');
    if (done) { last = wzCalc(st); wb.innerHTML = wzResultHTML(last); $('[data-nav]', sh).innerHTML = ''; save(); return; }
    wb.innerHTML = wzStepHTML(st, ss[i]);
    $('[data-nav]', sh).innerHTML = `${i ? '<button class="btn" data-back>← Назад</button>' : '<span></span>'}<button class="btn lime" data-next>${i === ss.length - 1 ? 'Показати результат' : 'Далі →'}</button>`;
    if (ss[i] === 'appl') apSum();
  };
  const apSum = () => { const L = wzLoads(st), P = L.reduce((a, r) => a + r.w * r.q, 0); const el = $('[data-apsum]', sh); if (el) el.innerHTML = L.length ? `Обрано ${L.length} · разом <b>${fmt(P / 1000, 2)} кВт</b>` : 'Нічого не обрано'; };
  const goTo = n => { dir = n > i ? 1 : -1; i = n; draw(); sh.querySelector('.sh-body').scrollTo({ top: 0, behavior: 'smooth' }); };
  sh.addEventListener('click', e => {
    const t = e.target, b = s => t.closest(s);
    if (b('[data-next]')) { if (steps()[i] === 'appl' && st.goal !== 'eco' && !wzLoads(st).length) { toast('Оберіть хоча б один прилад'); return; } goTo(i + 1); return; }
    if (b('[data-back]')) { goTo(i - 1); return; }
    const g = b('[data-goal]'); if (g) { st.goal = g.dataset.goal; save(); goTo(i + 1); return; }
    const ph = b('[data-ph]'); if (ph) { st.ph = +ph.dataset.ph; st.inv = ''; save(); goTo(i + 1); return; }
    const br = b('[data-br]'); if (br) { st.brand = br.dataset.br; st.inv = ''; st.bat = ''; save(); goTo(i + 1); return; }
    const h = b('[data-h]'); if (h) { st.h = +h.dataset.h; save(); $$('[data-h]', sh).forEach(x => x.classList.toggle('on', x === h)); $('[data-hv]', sh).value = st.h; return; }
    const ap = b('[data-ap]');
    if (ap) {
      const n = ap.dataset.ap;
      if (b('[data-apdel]')) { st.own = st.own.filter(o => o.n !== n); delete st.on[n]; save(); draw(); return; }
      const q = b('[data-apq]');
      if (q) st.on[n] = Math.max(0, Math.min(20, (st.on[n] || 0) + +q.dataset.apq));
      else if (b('[data-apt]')) st.on[n] = st.on[n] ? 0 : 1;
      else return;
      if (!st.on[n]) delete st.on[n];
      save(); ap.classList.toggle('on', !!st.on[n]); $('.wz-qty b', ap).textContent = st.on[n] || 0; apSum(); return;
    }
    if (b('[data-ownadd]')) { const n = $('[data-ownn]', sh).value.trim(), w = num($('[data-ownw]', sh).value); if (!n || !(w > 0)) { toast('Назва і потужність'); return; } if (!st.own.some(o => o.n === n) && !WZ_APPL.some(a => a[0] === n)) st.own.push({ n, w }); st.on[n] = 1; save(); draw(); return; }
    const iv = b('[data-inv]'); if (iv) { st.inv = iv.dataset.inv; st.bat = ''; save(); draw(); return; }
    const bt = b('[data-bat]'); if (bt) { st.bat = bt.dataset.bat; save(); draw(); return; }
    if (b('[data-edit]')) { goTo(0); return; }
    if (b('[data-cview]') && last) { openClientView(wzClientView(last)); return; }
    if (b('[data-tocli]') && last) { const r = last; pickClient(c => addPick(c, { t: 'Підбір системи', dept: 'sun', lines: wzSummary(r), cv: wzClientView(r) })); return; }
  });
  sh.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('[data-apw]')) { const n = t.closest('[data-ap]').dataset.ap, w = num(t.value); if (w > 0) { const o = st.own.find(x => x.n === n); if (o) o.w = w; else st.w[n] = w; save(); apSum(); } }
    if (t.matches('[data-hv]')) { const h = num(t.value); if (h > 0) { st.h = h; save(); $$('[data-h]', sh).forEach(x => x.classList.toggle('on', +x.dataset.h === h)); } }
    if (t.matches('[data-mon]')) { const m = num(t.value); if (m > 0) { st.mon = m; save(); } }
  });
  sh.addEventListener('change', e => { if (e.target.matches('[data-panel]')) { st.panel = e.target.value; save(); draw(); } });
  draw();
};
