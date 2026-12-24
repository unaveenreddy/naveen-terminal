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
  { id: 'flytbase', kind: 'case', chip: 'CASE STUDY', no: 'NV-404', title: 'FlytBase', meta: 'FlytBase · 24-hour design sprint', img: 'assets/work/flytbase.webp', alt: 'FlytBase drone command centre cover',
    desc: 'A 24-hour design challenge: a security command centre for a museum, run with drone-in-a-box.', cta: 'Read case study →', url: 'case-studies/flytbase.html' },
  { id: 'cleanbin', kind: 'case', chip: 'CASE STUDY', no: 'NV-505', title: 'CleanBin', meta: 'Healthcare · Mobile app', img: 'assets/work/cleanbin.webp', alt: 'CleanBin biomedical waste app cover',
    desc: 'A mobile app for scanning, identifying and handing over hospital biomedical waste.', cta: 'Read case study →', url: 'case-studies/cleanbin.html' },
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
  { id: 'race-car', chip: 'RACE CAR', title: 'Aarunya Racers', meta: 'Off-road race car · BAJA SAEINDIA', cat: 'Off-road race car', img: 'assets/play/race-car.webp?v=2', credit: 'Photo enhanced with AI', alt: 'Red off-road race car with its wheels off the ground above a pile of concrete blocks',
    desc: 'The roll cage, cockpit and body panels I designed for our college team\'s off-road car. It placed 3rd in Design Evaluation among 154 teams from across India.',
    long: 'I was design lead and vice captain of a 15-member college team. I designed the roll cage, cockpit and body panels, and we placed 3rd in Design Evaluation among 154 teams from across India.',
    tools: ['Roll cage', 'Cockpit', 'Body panels'], cta: 'See the race car ↗', url: 'https://unaveenreddy.github.io/aarunya-racers/' },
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
    <div class="lg-shot"><span class="lg-chip${p.kind === 'case' ? ' case' : ''}">${p.chip}</span><span class="lg-no">${p.no}</span><img src="${p.img}" alt="${esc(p.alt)}" loading="lazy"/>${p.credit ? `<span class="lg-credit">${esc(p.credit)}</span>` : ''}</div>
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
/* ---------- baggage claim: skills and tools ---------- */
const SKILLS = [
  ['Information architecture', 'Conversational AI canvases', 'Enterprise workflows', 'Dashboard UX', 'Accessibility · WCAG 2.1'],
  ['Multi-tier design tokens', 'Figma variables', 'HTML · CSS · JS', 'Agentic prototyping', '1:1 production parity'],
  ['User interviews', 'Usability testing', 'Rhino 3D CAD', 'Third-angle drafting', 'Process automation']
];
const ICON = {
  'Information architecture': '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 7v4M5 16v-3h14v3"/>',
  'Conversational AI canvases': '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  'Enterprise workflows': '<rect x="2" y="9" width="6" height="6" rx="1"/><rect x="16" y="3" width="6" height="6" rx="1"/><rect x="16" y="15" width="6" height="6" rx="1"/><path d="M8 12h4v-6h4M12 12v6h4"/>',
  'Dashboard UX': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16v-4M11 16V8M15 16v-6M19 16v-2"/>',
  'Accessibility · WCAG 2.1': '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8l7 1.5L19 8M12 9.5V14l-3 6M12 14l3 6"/>',
  'Multi-tier design tokens': '<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>',
  'Figma variables': '<rect x="7" y="2" width="5" height="6" rx="2.5"/><rect x="12" y="2" width="5" height="6" rx="2.5"/><rect x="7" y="8" width="5" height="6" rx="2.5"/><circle cx="14.5" cy="11" r="2.5"/><path d="M12 14v3.5A2.5 2.5 0 1 1 9.5 15H12"/>',
  'HTML · CSS · JS': '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  'Agentic prototyping': '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5"/><circle cx="12" cy="3.5" r="1"/>',
  '1:1 production parity': '<rect x="2" y="5" width="8" height="14" rx="1"/><rect x="14" y="5" width="8" height="14" rx="1"/><path d="M11 10h2M11 14h2"/>',
  'User interviews': '<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
  'Usability testing': '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  'Rhino 3D CAD': '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
  'Third-angle drafting': '<circle cx="7" cy="12" r="4"/><circle cx="7" cy="12" r="1.5"/><path d="M14 8l7-2v12l-7-2z"/>',
  'Process automation': '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'
};
const BAGS = [
  { c: '#ffc400', tag: 'TAG 01', name: 'Systems & enterprise UX', items: SKILLS[0], st: [['BLR', '#111', '#ffc400', '-8deg', '1.6em', '5em'], ['AI ✦', '#fff', '#111', '6deg', '11em', '17em']] },
  { c: '#4d8dff', tag: 'TAG 02', name: 'Design systems & code', items: SKILLS[1], st: [['</>', '#111', '#fff', '-6deg', '2em', '16em'], ['TOKENS', '#ffc400', '#111', '7deg', '9em', '5em']] },
  { c: '#22e07a', tag: 'TAG 03', name: 'Research & hardware', items: SKILLS[2], st: [['IITG', '#fff', '#111', '5deg', '2em', '6em'], ['CAD', '#111', '#22e07a', '-9deg', '12em', '17em']] }
];
BAGS.forEach((b, i) => {
  const el = document.createElement('div');
  el.className = 'bag'; el.style.setProperty('--c', b.c); el.style.setProperty('--o', '1');
  const packed = b.items.map((t, k) => `<div class="pk" style="--k:${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t] || ''}</svg><span>${t}</span></div>`).join('');
  const stickers = b.st.map(([t, bg, fg, r, l, top]) => `<span class="sticker" style="background:${bg};color:${fg};--r:${r};left:${l};top:${top}">${t}</span>`).join('');
  el.innerHTML = `<div class="bag-label"><span class="mono">BAG 0${i + 1} · 5 ITEMS PACKED</span><h3>${b.name}</h3></div>
    <div class="case"><i class="handle"></i>
      <div class="inside"><div class="packed">${packed}</div><i class="strap s-a"></i><i class="strap s-b"></i></div>
      <div class="lid"><div class="lid-out">${stickers}</div><div class="lid-in"><span class="mono">MESH POCKET</span></div></div>
      <div class="ltag"><b>${b.tag}</b>${b.name.split(' ')[0].toUpperCase()}</div><i class="wheel w1"></i><i class="wheel w2"></i></div>`;
  $('#lgBags').appendChild(el);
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
