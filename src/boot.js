/* ================= відділи і старт ================= */
/* SUN / WIND мають власні Головну, Обладнання і Розрахунок; Клієнти і Довідник — спільні */
for (const k of ['home', 'gear', 'calc']) { const sun = render[k]; render[k] = () => (S.dept === 'wind' ? W_RENDER[k] : sun)(); }
const deptEl = $('#dept');
$('[data-ico="sun"]', deptEl).innerHTML = sunSVG();
$('[data-ico="fan"]', deptEl).innerHTML = fanSVG('#9fd6ff', '#3d8bff');
const paintDept = () => $$('button', deptEl).forEach(b => { b.classList.toggle('on', b.dataset.d === S.dept); b.setAttribute('aria-selected', b.dataset.d === S.dept); });
function setDept(d, ev) {
  if (d === S.dept) return;
  const btn = ev && ev.currentTarget ? ev.currentTarget : $(`[data-d="${d}"]`, deptEl);
  while (stack.length) closeSheet();
  const apply = () => { S.dept = d; save(); paintDept(); applyTheme(); go(cur === 'ref' && d === 'wind' ? 'home' : cur, false); };
  if (!morph(btn, apply)) { const m = $('main'); m.classList.remove('swap'); m.offsetHeight; m.classList.add('swap'); }
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.isActive) try { navigator.vibrate(12); } catch (e) {}
}
$$('button', deptEl).forEach(b => b.addEventListener('click', ev => setDept(b.dataset.d, ev)));
/* підказка «Як це рахується» вгорі кожного калькулятора (тексти — data_hints.js) */
function hintHTML(key) { const h = CALC_HINTS[key]; return h ? `<details class="hint"><summary><i>?</i>Як це рахується — простими словами</summary><div class="hb">${h}</div></details>` : ''; }
function withHint(obj, pre) {
  for (const k of Object.keys(obj)) { const fn = obj[k]; obj[k] = (...a) => { const r = fn(...a); const sh = top(); if (sh && CALC_HINTS[pre + k] && !$('.hint', sh)) $('.sh-body', sh).insertAdjacentHTML('afterbegin', hintHTML(pre + k)); return r; }; }
}
withHint(CALC, ''); withHint(WCALC, 'w:');
/* свайп по шапці теж перемикає */
let sx = null;
deptEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
deptEl.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 30) setDept(dx > 0 ? 'wind' : 'sun'); });

$('#spBrand').innerHTML = 'EkoKlimat'.split('').map((c, i) => `<span style="animation-delay:${0.35 + i * 0.06}s">${c}</span>`).join('') + `<span class="pro" style="animation-delay:${0.35 + 9 * 0.06 + 0.12}s">PRO</span>`;

applyTheme(); paintDept();
const h0 = location.hash.slice(1);
go(VIEWS.includes(h0) && !(h0 === 'ref' && S.dept === 'wind') ? h0 : 'home', false);
const hideSplash = () => $('#splash').classList.add('gone');
$('#splash').onclick = hideSplash;
setTimeout(hideSplash, 3000);
setTimeout(() => { if (!stack.length) guideOnStart(); }, 3300);
idbOpen().then(db => { idb = db; return idbAll(); }).then(() => { if (photos.size) render[cur](); });
/* офлайн і встановлення іконкою — лише на справжньому сайті (GitHub Pages), не в артефакті */
if ('serviceWorker' in navigator && (location.protocol === 'https:' && !/claude\.ai|claudeusercontent/.test(location.host))) navigator.serviceWorker.register('sw.js').catch(() => {});
/* фото товарів (~1 МБ) — у кеш одразу, щоб каталог мав фото і без інтернету */
if ('caches' in window && location.protocol === 'https:' && !/claude\.ai|claudeusercontent/.test(location.host)) {
  const warm = () => caches.open('ekoklimat-v1').then(async c => { const fs = [...new Set(Object.values(PHOTO).map(p => p.f))]; for (const f of fs) if (!(await c.match(f))) { try { const r = await fetch(f); if (r.ok) await c.put(f, r); } catch (e) { return; } } }).catch(() => {});
  (window.requestIdleCallback || (f => setTimeout(f, 4000)))(warm);
}
if (window.claude && claude.use) claude.use('downloads').then(d => { downloads = d; }).catch(() => {});
