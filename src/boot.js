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
$$('button', deptEl).forEach(b => { b.classList.toggle('on', b.dataset.d === S.dept); b.setAttribute('aria-selected', b.dataset.d === S.dept); });
function setDept(d, ev) {
  if (d === S.dept) return;
  S.dept = d; save();
  const r = (ev && ev.currentTarget ? ev.currentTarget : $(`[data-d="${d}"]`, deptEl)).getBoundingClientRect();
  const rp = document.createElement('div'); rp.className = 'ripple'; rp.style.left = (r.left + r.width / 2) + 'px'; rp.style.top = (r.top + r.height / 2) + 'px';
  document.body.appendChild(rp); setTimeout(() => rp.remove(), 950);
  paintDept(); applyTheme();
  while (stack.length) closeSheet();
  const m = $('main'); m.classList.remove('swap'); m.offsetHeight; m.classList.add('swap');
  go(cur === 'ref' && d === 'wind' ? 'home' : cur, false);
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.isActive) try { navigator.vibrate(12); } catch (e) {}
}
$$('button', deptEl).forEach(b => b.addEventListener('click', ev => setDept(b.dataset.d, ev)));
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
idbOpen().then(db => { idb = db; return idbAll(); }).then(() => { if (photos.size) render[cur](); });
/* офлайн і встановлення іконкою — лише на справжньому сайті (GitHub Pages), не в артефакті */
if ('serviceWorker' in navigator && (location.protocol === 'https:' && !/claude\.ai|claudeusercontent/.test(location.host))) navigator.serviceWorker.register('sw.js').catch(() => {});
if (window.claude && claude.use) claude.use('downloads').then(d => { downloads = d; }).catch(() => {});
