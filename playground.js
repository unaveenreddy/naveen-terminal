/* =========================================================
   NAVEEN TERMINAL · Lounge
   Builds the lounge board cards, the optional printed lounge pass,
   and the boarding wipe into a case study.
   ========================================================= */
(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;

// case studies open a page on this site; side projects open their own live app and can print a pass
const PICKS = [
  { id: 'design-to-code', kind: 'case', chip: 'CASE STUDY', no: 'NV-606', title: 'Design to Code', meta: 'Anthrobyte AI · Design engineer', img: 'assets/work/design-to-code.webp', alt: 'Design to Code cover for Anthrobyte AI',
    desc: 'A design system built in code, and a working prototype for an AI pricing-intelligence platform.', cta: 'Read case study →', url: 'case-studies/design-to-code.html' },
  { id: 'kanso', chip: 'APP', title: 'Kanso', meta: 'Local-first kanban', cat: 'App · local-first kanban', img: 'assets/play/kanso.webp', alt: 'Kanso kanban board with cards in columns',
    desc: 'A fast, calm kanban board that lives on your device, with no sign-up. Works offline, with undo, a command palette and light and dark themes.',
    long: 'A fast, calm kanban board that lives on your device with no sign-up. Drag and drop with mouse, touch, or keyboard, with undo and redo, a command palette, light and dark themes, and offline support.',
    tools: ['React', 'TypeScript', 'Tailwind'], cta: 'Open Kanso ↗', url: 'https://unaveenreddy.github.io/kanso/' },
  { id: 'strings', chip: 'SOUND TOY', title: 'String Project', meta: 'Generative sound', cat: 'Generative sound', img: 'assets/play/strings.webp', alt: 'String Project, rows of strings on a cream sheet',
    desc: 'A sheet of strings you pluck like a guitar laid flat. Every string is tuned to the same scale, so any chord sounds good.',
    long: 'A sheet of lines you pluck like a guitar laid flat. Every string is tuned to a C-major pentatonic note and synthesised live with the Karplus-Strong algorithm, so any chord sounds good.',
    tools: ['Canvas', 'Web Audio', 'Karplus-Strong'], cta: 'Play strings ↗', url: 'https://unaveenreddy.github.io/string-project/' },
  { id: 'chimes', chip: 'SOUND TOY', title: 'Digital Wind Chimes', meta: 'Interactive sound', cat: 'Interactive sound', img: 'assets/play/chimes.webp?v=2', alt: 'Digital Wind Chimes, a brass chime with a wooden clapper and sail, beside a desk fan',
    desc: 'Aim a desk fan at a brass chime, pull the sail, or tap a tube. A tube only rings when the clapper hits it, as loud as the hit.',
    long: 'Aim a desk fan at a brass chime, pull the sail, or tap a tube. Gusts swing the clapper, and a tube only rings when the clapper hits it, with the overtones of a real hanging metal tube.',
    tools: ['Canvas', 'Web Audio', 'Physics'], cta: 'Play chimes ↗', url: 'https://unaveenreddy.github.io/digital-wind-chimes/' },
];

/* ---------- clock ---------- */
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const tick = () => { $('#clock').textContent = `${fmt.format(new Date())} IST`; };
tick(); setInterval(tick, 1000);

/* ---------- cursor ---------- */
if (fine) {
  const cur = $('#cursor'), lab = $('#cursorLabel');
  addEventListener('pointermove', e => { cur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; });
  document.addEventListener('pointerover', e => {
    const l = e.target.closest('[data-cursor]');
    cur.classList.toggle('label', !!l); if (l) lab.textContent = l.dataset.cursor;
  });
}

/* ---------- mobile menu ---------- */
{
  const btn = $('#menuBtn'), nav = $('#mnav');
  const set = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}

/* ---------- lounge board ---------- */
let side = 0;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
PICKS.forEach(p => {
  if (p.kind !== 'case') p.no = `L-${String(++side).padStart(3, '0')}`;
  const ext = /^https?:/.test(p.url);
  const card = document.createElement('article');
  card.className = 'lg-card';
  card.innerHTML = `
    <div class="lg-shot"><span class="lg-chip${p.kind === 'case' ? ' case' : ''}">${p.chip}</span><span class="lg-no">${p.no}</span><img src="${p.img}" alt="${esc(p.alt)}" loading="lazy"/></div>
    <div class="lg-body">
      <span class="lg-meta">${esc(p.meta)}</span>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.desc)}</p>
      ${p.tools ? `<div class="lg-tools">${p.tools.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="lg-acts">
        <a class="btn btn-yellow" href="${p.url}"${ext ? ' target="_blank" rel="noopener"' : ''} data-cursor="${p.kind === 'case' ? 'BOARD' : 'OPEN'}">${p.cta}</a>
        ${p.kind === 'case' ? '' : '<button class="lg-pass" type="button" data-cursor="PRINT">Print lounge pass</button>'}
      </div>
    </div>`;
  const go = card.querySelector('.btn');
  if (p.kind === 'case') go.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); boardCase(p, e); });
  const pass = card.querySelector('.lg-pass');
  if (pass) pass.addEventListener('click', () => printPass(p));
  $('#lgGrid').appendChild(card);
});
$('#lgCount').textContent = `${PICKS.length} PICKS`;

/* ---------- boarding wipe into a case study ---------- */
function boardCase(p, e) {
  const r = e.currentTarget.getBoundingClientRect();
  const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
  const w = $('#wipe');
  $('#wipeTitle').textContent = p.title; $('#wipeMeta').textContent = `${p.no} · ${p.meta}`;
  const go = () => { location.href = p.url; };
  if (window.gsap && !reduce) gsap.fromTo(w, { clipPath: `circle(0% at ${x}px ${y}px)` }, { clipPath: `circle(150% at ${x}px ${y}px)`, duration: .9, ease: 'expo.inOut', onComplete: () => setTimeout(go, 400) });
  else go();
}
addEventListener('pageshow', () => { $('#wipe').style.clipPath = ''; });

/* ---------- printed lounge pass (optional extra for side projects) ---------- */
let lastFocus = null;
function printPass(p) {
  lastFocus = document.activeElement;
  const d = new Date();
  $('#rcNo').textContent = `PASS #${p.no.replace('L-', '0')}`;
  $('#rcDate').textContent = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  $('#rcImg').src = p.img; $('#rcImg').alt = `${p.title} screenshot`;
  $('#rcCat').textContent = p.cat.toUpperCase();
  $('#rcTitle').textContent = p.title;
  $('#rcDesc').textContent = p.long;
  $('#rcLines').innerHTML = `<div><span>BUILT WITH</span><span>QTY</span></div>` + p.tools.map(t => `<div><span>${esc(t.toUpperCase())}</span><span>1</span></div>`).join('') + `<div><span>CURIOSITY</span><span>∞</span></div>`;
  let h = 0, out = '', x = 0; for (const c of p.title) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  while (x < 300) { h = (h * 1103515245 + 12345) >>> 0; const w = 1 + (h >>> 28) % 4; if ((h >>> 8) & 1) out += `<rect x="${x}" y="0" width="${w}" height="44" fill="#18181b"/>`; x += w + 1; }
  $('#rcBar').innerHTML = out;
  const open = $('#rcOpen'); open.hidden = false; open.href = p.url; open.target = '_blank'; open.rel = 'noopener'; open.setAttribute('aria-label', `Open ${p.title}`);
  const rc = $('#rc'), paper = $('#rcPaper');
  rc.classList.add('on'); rc.setAttribute('aria-hidden', 'false');
  paper.scrollTop = 0;
  if (window.gsap && !reduce) {
    gsap.killTweensOf(paper);
    gsap.fromTo(paper, { clipPath: 'inset(0 0 100% 0)', y: -40 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.4, ease: 'steps(18)', delay: .25 });
  } else paper.style.clipPath = 'inset(0 0 0 0)';
  setTimeout(() => $('#rcX').focus(), 300);
}
function closePass() {
  const rc = $('#rc'); rc.classList.remove('on'); rc.setAttribute('aria-hidden', 'true');
  $('#rcPaper').style.clipPath = 'inset(0 0 100% 0)';
  lastFocus && lastFocus.focus();
}
$('#rcX').addEventListener('click', closePass);
$('#rcBackdrop').addEventListener('click', closePass);
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#rc').classList.contains('on')) closePass(); });

/* ---------- smooth scroll and gentle reveals ---------- */
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ lerp: .09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -70 }); } }));
  }
  if (!reduce) {
    gsap.from('.lg-sign', { opacity: 0, scale: .92, filter: 'brightness(2.4) blur(8px)', duration: 1.3, ease: 'expo.out', delay: .1 });
    gsap.from('.lg-kicker, .lg-lede, .lg-stats', { opacity: 0, y: 16, duration: .9, ease: 'expo.out', stagger: .1, delay: .35 });
    gsap.from('.lg-card', { opacity: 0, y: 40, duration: .9, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '#lgGrid', start: 'top 85%' } });
  }
}
})();
