/* All projects: the same departures board as the home page, every project listed */
(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const FLIGHTS = window.NT_FLIGHTS || [];
const LIST = [...FLIGHTS.filter(f => !f.side), ...FLIGHTS.filter(f => f.side)];
const caseUrl = f => `case-studies/${f.page || f.id}.html`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* clock */
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const tick = () => { const t = fmt.format(new Date()); $('#clock').textContent = `${t} IST`; $('#boardClock').textContent = t.slice(0, 5); };
tick(); setInterval(tick, 1000);

/* mobile menu */
{
  const btn = $('#menuBtn'), nav = $('#mnav');
  const set = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}

/* split-flap tiles, one group per word so names wrap between words on phones */
const tiles = text => String(text).toUpperCase().split(' ').map(w =>
  `<span class="fw">${[...w].map(ch => `<span class="ft" data-ch="${esc(ch)}"><b>${esc(ch)}</b></span>`).join('')}</span>`).join('');
function flap(el, delay = 0, yellow = false) {
  const ts = $$('.ft', el);
  ts.forEach((t, i) => {
    if (yellow) t.classList.add('y');
    const ch = t.dataset.ch, b = t.firstChild;
    if (reduce) return;
    const n = 3 + Math.floor(Math.random() * 6); let k = 0;
    b.textContent = ' '; t.classList.add('blank');
    setTimeout(function step() {
      k++; t.classList.remove('flip'); void t.offsetWidth; t.classList.add('flip');
      const c = k >= n ? ch : CH[Math.random() * CH.length | 0];
      b.textContent = c; t.classList.toggle('blank', c === ' ');
      if (k < n) setTimeout(step, 58);
    }, delay + i * 28);
  });
}

/* rows */
const board = $('#board');
function openRow(row) { $$('.flight.open').forEach(r => r !== row && r.classList.remove('open')); row.classList.add('open'); }
const closeRow = row => row.classList.remove('open');
LIST.forEach((f, i) => {
  const row = document.createElement('a');
  row.className = 'board-row flight'; row.href = caseUrl(f); row.setAttribute('role', 'listitem');
  row.innerHTML = `<span class="c-year">${f.year}</span><span class="c-no">${f.no}</span><span class="c-dest"><span class="c-txt"><span class="flapword">${tiles(f.title)}</span></span></span><span class="c-op">${esc(f.op)}</span><span class="c-gate">${f.gate}</span><span class="status ${f.st}">${f.status}</span><span class="c-more" aria-hidden="true"><span class="c-more-in"><img class="c-shot" src="assets/work/${f.id}.webp" alt="" width="240" height="160" loading="lazy" decoding="async"/><span class="c-kpi"><span class="c-desc">${esc(f.sub)}</span><b>${esc(f.kpi)}</b><small>${esc(f.kpiL)}</small></span><span class="c-cta">Open case study →</span></span></span>`;
  row.setAttribute('aria-label', `${f.no} ${f.title}: ${f.sub} ${f.op}, ${f.status}`);
  let intent = 0;
  row.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(intent); intent = setTimeout(() => openRow(row), 140); });
  row.addEventListener('pointerleave', e => { clearTimeout(intent); if (e.pointerType === 'mouse') closeRow(row); });
  row.addEventListener('focus', () => { if (row.matches(':focus-visible')) openRow(row); });
  row.addEventListener('blur', () => closeRow(row));
  row.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (coarse && !row.classList.contains('open')) { e.preventDefault(); openRow(row); }
  });
  board.appendChild(row);
  flap(row.querySelector('.flapword'), 300 + i * 90);
});
$('#apCount').textContent = `${LIST.length} PROJECTS`;
$('#boardHint').textContent = coarse ? 'Tap a project for details, tap again to open it' : 'Point at a project for details, click to open it';
const title = $('#apTitle'); title.innerHTML = tiles('All projects'); flap(title, 0, true);
})();
