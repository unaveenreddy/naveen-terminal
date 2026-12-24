/* =========================================================
   NAVEEN TERMINAL — "X" edition · interactions
   GSAP + ScrollTrigger + Lenis (CDN), Canvas 2D runway,
   Web Audio flaps & chimes, pre-recorded PA announcements.
   ========================================================= */
(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const mobile = () => innerWidth < 760;
const hasGSAP = !!(window.gsap && window.ScrollTrigger);

/* =========================================================
   DATA — real flights & milestones
   ========================================================= */
const FLIGHTS = [
  { id: 'veritrustx-ti-portal', no: 'NV-707', title: 'Issuer Platform', sub: 'A portal where universities get accredited, issue signed credentials and revoke them, in plain words.', op: 'VeriTrustX', gate: 'D7', year: '2026', status: 'PROTOTYPED', st: 'st-blue', kpi: '4 steps', kpiL: 'from setup code to accredited' },
  { id: 'veritrustx-wallet', no: 'NV-708', title: 'User Wallet', sub: 'A mobile and web wallet to keep verified degrees and IDs, and share proof in a few taps.', op: 'VeriTrustX', gate: 'D7B', year: '2026', status: 'PROTOTYPED', st: 'st-blue', kpi: '7 to 3', kpiL: 'inputs before the wallet opens' },
  { id: 'admesh-advert-formats', page: 'admesh-ad-formats-story-v2', no: 'NV-203', title: 'Admesh Ad Formats', sub: 'Research and a format system for ads that live inside AI-assistant answers.', op: 'Admesh AI', gate: 'D2B', year: '2026', status: 'DEPLOYED', st: 'st-blue', kpi: '3', kpiL: 'families of AI-native ad formats' },
  { id: 'admesh-design-system', no: 'NV-202', title: 'Admesh Design System', sub: 'Atomic design system with tokens, core UI, and AI-chat components for an ad platform.', op: 'Admesh AI', gate: 'D2', year: '2026', status: 'ON TIME', st: 'st-green', kpi: 'Atomic', kpiL: 'tokens → components → pages' },
  { id: 'zero-carbon-one', no: 'NV-101', title: 'Zero Carbon One', sub: 'Conversational AI platform tracking Scope 1, 2 and 3 emissions across cement plants.', op: 'Adani Cements', gate: 'D1', year: '2025', status: 'SHIPPED', st: 'st-green', kpi: 'Scope 1–3', kpiL: 'Net-zero tracking' },
  { id: 'orbit', no: 'NV-303', title: 'Orbit Pipeline', sub: 'One workspace for collections, approvals and files across a jewellery brand’s launch teams.', op: 'Melorra', gate: 'D3', year: '2023', status: 'USER-TESTED', st: 'st-amber', kpi: '6+ teams', kpiL: 'on one launch workspace' },
  { id: 'flytbase', side: true, no: 'NV-404', title: 'FlytBase', sub: 'A 24-hour design challenge: a security command centre using drone-in-a-box.', op: 'Design challenge', gate: 'D4', year: '2024', status: '24-HR TASK', st: 'st-amber', kpi: '24 h', kpiL: 'design challenge' },
  { id: 'cleanbin', side: true, no: 'NV-505', title: 'CleanBin', sub: 'Scanning, identifying and handing over hospital biomedical waste.', op: 'Healthcare', gate: 'D5', year: '2024', status: 'COMPLETED', st: 'st-green', kpi: 'Mobile', kpiL: 'waste handover app' },
  { id: 'design-to-code', side: true, no: 'NV-606', title: 'Design to Code', sub: 'A design system in code and a prototype for an AI pricing-intelligence platform.', op: 'Anthrobyte AI', gate: 'D6', year: '2024', status: 'CODE-NATIVE', st: 'st-blue', kpi: 'Code', kpiL: 'design system + prototype' },
];
const MAIN = FLIGHTS.filter(f => !f.side);
// A flight's page defaults to its id; `page` points it at a different file
const caseUrl = (f) => `case-studies/${f.page || f.id}.html`;

const NODES = { TIR: [384, 598, 'Tirupati'], IXC: [299, 105, 'Ropar · Chandigarh'], BLR: [325, 617, 'Bengaluru'], GAU: [777, 238, 'Guwahati'] };
const LEGS = [
  { code: 'TIR', year: '2015-19', title: 'B.Tech, Mechanical Engineering', text: 'SVEC Tirupati. CAD precision, structures, mechanics and manufacturing constraints.' },
  { code: 'IXC', year: '2019', title: 'BAJA SAE · IIT Ropar finals', text: 'Engineered a custom all-terrain vehicle chassis and raced it at the national finals.' },
  { code: 'BLR', year: '2019-23', title: 'Melorra · product & automation', text: 'Designed Orbit, a collection-launch workspace for designers, managers and 6+ teams.' },
  { code: 'GAU', year: '2023-25', title: 'M.Des, IIT Guwahati', text: 'Human-centred design, cognitive psychology, systems thinking and AI interaction.' },
  { code: 'BLR', year: '2025 → NOW', title: 'Product designer & design engineer', text: 'Enterprise AI, design systems and code-native products for Adani and Admesh, and a redesign of the open-source Anthrobyte AI platform.' }
];
const SKILLS = [
  ['Information architecture', 'Conversational AI canvases', 'Enterprise workflows', 'Dashboard UX', 'Accessibility · WCAG 2.1'],
  ['Multi-tier design tokens', 'Figma variables', 'HTML · CSS · JS', 'Agentic prototyping', '1:1 production parity'],
  ['User interviews', 'Usability testing', 'Rhino 3D CAD', 'Third-angle drafting', 'Process automation']
];
const PILLAR = [['var(--yellow)', 'SYSTEMS & ENTERPRISE UX'], ['var(--blue)', 'DESIGN SYSTEMS & CODE'], ['var(--green)', 'RESEARCH & HARDWARE']];

/* =========================================================
   SOUND — Web Audio flaps & chimes + pre-recorded PA
   ========================================================= */
const Sound = {
  ctx: null, on: false, lastFlap: 0, unlocked: false, waiters: [],
  // browsers only allow audio after a click or key press; announcements wait here until then
  ready() { return this.unlocked ? Promise.resolve() : new Promise(r => this.waiters.push(r)); },
  flush() { const w = this.waiters; this.waiters = []; w.forEach(f => f()); },
  init() {
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(f, t, d, v) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(this.ctx.destination); g.connect(this.hall()); o.start(t); o.stop(t + d);
  },
  // the same big-hall echo the recorded announcements have, so the chime sits in the terminal too
  hall() {
    if (this.verb) return this.verb;
    const sr = this.ctx.sampleRate, n = sr * 1.6, ir = this.ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-6.91 * i / (sr * 1.4)); }
    // echo stays bright and light: nothing below about 600 Hz, so it never booms
    const cv = this.ctx.createConvolver(), hp = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    cv.buffer = ir; hp.type = 'highpass'; hp.frequency.value = 600; hp.Q.value = .8; g.gain.value = .22;
    cv.connect(hp).connect(g).connect(this.ctx.destination);
    return (this.verb = cv);
  },
  chime() {
    if (!this.ctx) return 0;
    const n = this.ctx.currentTime + .05;
    [[523.25, 0], [659.25, .42], [783.99, .84]].forEach(([f, t]) => { this.tone(f, n + t, 1.3, .15); this.tone(f * 2, n + t, .5, .025); });
    return 1900;
  },
  // short two-note ding-dong ahead of a single boarding call
  ding() {
    if (!this.ctx) return 0;
    const n = this.ctx.currentTime + .03;
    [[659.25, 0], [523.25, .32]].forEach(([f, t]) => { this.tone(f, n + t, 1, .12); this.tone(f * 2, n + t, .4, .02); });
    return 900;
  },
  // split-flap clack: release click, plastic body ring, low thud, then the smaller click of the tile landing.
  // six slightly different takes are baked once and picked at random so a long word sounds like real hardware
  makeFlaps() {
    const sr = this.ctx.sampleRate, TAU = Math.PI * 2;
    this.flapBufs = Array.from({ length: 6 }, (_, v) => {
      const len = Math.floor(sr * .07), b = this.ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
      const f1 = 1350 + Math.random() * 600, f2 = 3000 + Math.random() * 900, ft = 140 + Math.random() * 60, land = .010 + v * .0012;
      for (let i = 0; i < len; i++) {
        const t = i / sr, t2 = t - land;
        const click = (Math.random() * 2 - 1) * Math.exp(-t / .0012);
        const body = Math.sin(TAU * f1 * t) * Math.exp(-t / .011) * .55 + Math.sin(TAU * f2 * t) * Math.exp(-t / .005) * .3;
        const thud = Math.sin(TAU * ft * t) * Math.exp(-t / .016) * .45;
        const landing = t2 > 0 ? (Math.random() * 2 - 1) * Math.exp(-t2 / .0009) * .55 + Math.sin(TAU * f1 * 1.12 * t2) * Math.exp(-t2 / .007) * .3 : 0;
        d[i] = (click + body + thud + landing) * .5;
      }
      return b;
    });
  },
  // vol 1 is the board level; the hero name passes a higher one so it stands out
  flap(vol = 1) {
    if (!this.on || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastFlap < 14) return;      // keep big boards from overloading audio
    this.lastFlap = now;
    if (!this.flapBufs) this.makeFlaps();
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = this.flapBufs[Math.random() * this.flapBufs.length | 0];
    s.playbackRate.value = .9 + Math.random() * .2;
    g.gain.value = .16 * vol * (.75 + Math.random() * .25);
    if (!this.flapBus) {   // limiter so a whole word of overlapping clacks never distorts
      const c = this.ctx.createDynamicsCompressor(); c.threshold.value = -14; c.knee.value = 6; c.ratio.value = 8; c.attack.value = .002; c.release.value = .12;
      c.connect(this.ctx.destination); this.flapBus = c;
    }
    s.connect(g).connect(this.flapBus); g.connect(this.hall());
    s.start();
  },
  // passport stamp: rubber block hitting paper on a wooden desk. A dull mid "pap", a little paper crisp,
  // a heavy low thump and a short desk ring; each stamp is baked fresh with small changes so a row of five never repeats
  stamp() {
    if (!this.on || !this.ctx) return;
    const now = performance.now();
    if (now - (this.lastStamp || 0) < 70) return;
    this.lastStamp = now;
    const sr = this.ctx.sampleRate, TAU = Math.PI * 2, len = Math.floor(sr * .22);
    const b = this.ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
    const fThump = 70 + Math.random() * 25, fDesk = 190 + Math.random() * 50, fPap = 900 + Math.random() * 300;
    let lp = 0, bp1 = 0, bp2 = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr, n = Math.random() * 2 - 1;
      lp += (n - lp) * .08;                                       // dull noise for the rubber "pap"
      bp1 += (n - bp1) * .5; bp2 = n - bp1;                       // bright noise for the paper
      const pap = lp * Math.exp(-t / .018) * 2.2 + Math.sin(TAU * fPap * t) * Math.exp(-t / .006) * .25;
      const paper = bp2 * Math.exp(-t / .0035) * .35;
      const thump = Math.sin(TAU * fThump * t * (1 - t * 1.2)) * Math.exp(-t / .045) * 1.1;
      const desk = Math.sin(TAU * fDesk * t) * Math.exp(-t / .07) * .28;
      d[i] = (pap + paper + thump + desk) * Math.min(1, t / .0008) * .55;
    }
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = b; g.gain.value = .55 * (.85 + Math.random() * .15);
    s.connect(g).connect(this.ctx.destination);
    const send = this.ctx.createGain(); send.gain.value = .25; g.connect(send).connect(this.hall());
    s.start();
  },
  // jet engine: filtered noise for the roar plus a low hum; level 0..1 follows the throttle
  engine(level) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (!this.eng) {
      if (!this.on || level <= 0) return;
      const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .7;
      const hum = this.ctx.createOscillator(); hum.type = 'sawtooth';
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180;
      const hg = this.ctx.createGain(); hg.gain.value = .35;
      const g = this.ctx.createGain(); g.gain.value = 0;
      src.connect(bp).connect(g); hum.connect(lp).connect(hg).connect(g); g.connect(this.ctx.destination);
      src.start(); hum.start();
      this.eng = { bp, hum, g };
    }
    const v = this.on ? level : 0;
    this.eng.bp.frequency.setTargetAtTime(260 + v * 1300, t, .25);
    this.eng.hum.frequency.setTargetAtTime(42 + v * 80, t, .25);
    this.eng.g.gain.setTargetAtTime(v * .055, t, .3);
  }
};

// Announcements are pre-recorded lines (assets/pa) already run through a PA speaker and hall echo,
// so they sound like a terminal tannoy rather than the browser's own voice.
const PA = {
  token: 0, speaking: false, heard: new Set(), bufs: {}, src: null,
  load(name) {
    if (!this.bufs[name]) this.bufs[name] = fetch(`assets/pa/${name}.mp3?v=4`).then(r => r.arrayBuffer())
      .then(b => new Promise((res, rej) => Sound.ctx.decodeAudioData(b, res, rej))).catch(() => null);
    return this.bufs[name];
  },
  ui(on) { this.speaking = on; document.documentElement.classList.toggle('pa-on', on); },
  stop(keep) {
    this.token++; this.now = '';
    if (this.src) { try { this.src.stop(); } catch (e) { /* already ended */ } this.src = null; }
    if (!keep) this.ui(false);
  },
  async say(names, short) {
    if (!Sound.on) return;
    if (!Sound.unlocked) { await Sound.ready(); if (!Sound.on) return; }
    Sound.init(); if (!Sound.ctx) return;
    this.stop(true); const my = ++this.token; this.ui(true); this.now = names.join();
    const bufs = names.map(n => this.load(n));
    await new Promise(r => setTimeout(r, short ? Sound.ding() : Sound.chime()));
    for (const p of bufs) {
      const b = await p;
      if (my !== this.token) return;
      if (!b) continue;
      await new Promise(res => {
        const s = Sound.ctx.createBufferSource(); s.buffer = b; s.connect(Sound.ctx.destination);
        s.onended = res; this.src = s; s.start();
      });
      if (my !== this.token) return;
      await new Promise(r => setTimeout(r, 220));
    }
    if (my === this.token) { this.src = null; this.now = ''; this.ui(false); }
  },
  greeting() { const h = new Date().getHours(); return h < 12 ? 'g-morning' : h < 17 ? 'g-afternoon' : 'g-evening'; },
  // if the visitor's first click comes after they have scrolled well past the runway, skip the welcome
  welcome() { Sound.ready().then(() => { if (scrollY < innerHeight * 2) this.say([this.greeting(), 'w-who']); }); },
  section(id) {
    if (!Sound.on || !Sound.unlocked || this.speaking || this.heard.has(id)) return;
    if (!['departures', 'route', 'passport', 'baggage'].includes(id)) return;
    this.heard.add(id);
    this.say([`s-${id}`]);
  },
  // a soft ding when a visitor rests on a flight row (no spoken call)
  flight(id) {
    if (!Sound.on || !Sound.unlocked) return;
    const t = performance.now();
    if (this.lastFlight === id && t - this.lastDing < 1500) return;
    this.lastFlight = id; this.lastDing = t;
    this.heard.add('departures');
    Sound.ding();
  }
};

// lets the Reach out form (contact.js) stamp its DELIVERED slip with the passport sound
window.NTSound = { stamp: () => Sound.on && Sound.unlocked && Sound.stamp() };

// Sound is on by default; turning it off (or boarding silently) is remembered for the next visit
let soundPref = null; try { soundPref = localStorage.getItem('nt-sound'); } catch (e) { /* private mode */ }
function setSound(on, remember) {
  Sound.on = on; if (!on) PA.stop(); else if (Sound.unlocked) Sound.init();
  const b = $('#soundBtn'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); $('#soundLbl').textContent = on ? 'SOUND ON' : 'SOUND OFF';
  if (remember) { soundPref = on ? 'on' : 'off'; try { localStorage.setItem('nt-sound', soundPref); } catch (e) { /* private mode */ } }
}
setSound(soundPref !== 'off');
const unlockAudio = e => {
  ['pointerdown', 'keydown', 'touchend'].forEach(t => removeEventListener(t, unlockAudio, true));
  Sound.unlocked = true; if (Sound.on) Sound.init();
  // a first click on the sound button decides on/off itself, so its click handler releases the queue
  if (!(e.target.closest && e.target.closest('#soundBtn'))) Sound.flush();
};
['pointerdown', 'keydown', 'touchend'].forEach(t => addEventListener(t, unlockAudio, true));
$('#soundBtn').addEventListener('click', () => { setSound(!Sound.on, true); Sound.flush(); if (Sound.on && !PA.heard.has('welcome')) { PA.heard.add('welcome'); PA.welcome(); } });

/* =========================================================
   SPLIT-FLAP ENGINE
   ========================================================= */
const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-·';
function flapTo(el, text, o = {}) {
  text = String(text).toUpperCase();
  const len = o.len || text.length;
  let tiles = [...el.children];
  if (tiles.length !== len) {
    el.innerHTML = Array.from({ length: len }, () => '<span class="ft blank"><b> </b></span>').join('');
    tiles = [...el.children];
  }
  tiles.forEach((t, i) => {
    const ch = text[i] || ' ', b = t.firstChild;
    if (o.yellow) t.classList.add('y');
    if (reduce) { b.textContent = ch; t.classList.toggle('blank', ch === ' '); return; }
    const n = ch === ' ' ? 1 : 3 + Math.floor(Math.random() * (o.cycles || 6));
    let k = 0;
    setTimeout(function tick() {
      k++;
      t.classList.remove('flip'); void t.offsetWidth; t.classList.add('flip');
      const c = k >= n ? ch : CH[Math.random() * CH.length | 0];
      b.textContent = c; t.classList.toggle('blank', c === ' ');
      Sound.flap(o.vol);
      if (k < n) setTimeout(tick, 58);
    }, (o.delay || 0) + i * (o.step || 40));
  });
}
// pre-build blank tiles so layout is stable before animating
$$('.flapword[data-text]').forEach(el => { el.innerHTML = Array.from({ length: el.dataset.text.length }, () => '<span class="ft blank"><b> </b></span>').join(''); });

/* =========================================================
   CLOCK
   ========================================================= */
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const tickClock = () => { const t = fmt.format(new Date()); $('#clock').textContent = `${t} IST`; $('#boardClock').textContent = t.slice(0, 5); };
tickClock(); setInterval(tickClock, 1000);

/* =========================================================
   CURSOR
   ========================================================= */
if (fine) {
  const cur = $('#cursor'), lab = $('#cursorLabel');
  addEventListener('pointermove', e => { cur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; });
  document.addEventListener('pointerover', e => {
    const l = e.target.closest('[data-cursor]');
    cur.classList.toggle('label', !!l); if (l) lab.textContent = l.dataset.cursor;
  });
}

/* ---------- 4.1 mobile menu ---------- */
const menuBtn = $('#menuBtn'), mnav = $('#mnav');
function closeMenu() { if (!mnav) return; mnav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; }
if (menuBtn) {
  menuBtn.addEventListener('click', () => { const o = !mnav.classList.contains('open'); mnav.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); menuBtn.textContent = o ? 'Close' : 'Menu'; });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
}

/* =========================================================
   RUNWAY RENDERER (WebGL2 sky and ground, Canvas 2D lights and clouds, local time of day)
   ========================================================= */
const RW = { target: 0, fp: 0, snap: true, skipUntil: 0, onFlight: null, speed: 0, tSpeed: 0, travel: 0, pitch: 0, climb: 0, bank: 0, tBank: 0, fog: 0, cloud: 0, visible: true };
(() => {
  const cv = $('#runwayCanvas'), ctx = cv.getContext('2d');
  const gcv = $('#runwayGL'), pin = $('.runway-pin');
  let W = 0, H = 0, DPR = 1;
  const size = () => {
    DPR = Math.min(devicePixelRatio || 1, mobile() ? 1.25 : 1.6); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    if (gcv) { gcv.width = W * DPR; gcv.height = H * DPR; }
  };
  size(); addEventListener('resize', size);

  /* ---- time of day: the visitor's local clock; ?hour=7.5 or ?tod=dawn|day|dusk|night to preview ---- */
  const mixC = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  // keyed by sun elevation (-1 deep night .. 1 noon); runway 09 faces east, so sunrise is ahead
  const KEYS = [
    { e: -.35, top: [3, 5, 14], mid: [9, 14, 32], hor: [28, 30, 46], haze: [20, 22, 36], amb: [34, 40, 62], light: 1, star: 1 },
    { e: -.12, top: [12, 22, 56], mid: [44, 54, 100], hor: [150, 112, 124], haze: [84, 82, 108], amb: [72, 74, 102], light: .9, star: .25 },
    { e: 0, top: [38, 66, 126], mid: [118, 128, 168], hor: [250, 164, 104], haze: [206, 162, 134], amb: [188, 152, 134], light: .55, star: 0 },
    { e: .15, top: [56, 106, 178], mid: [136, 172, 214], hor: [244, 206, 164], haze: [214, 202, 188], amb: [236, 218, 196], light: .22, star: 0 },
    { e: .45, top: [42, 100, 186], mid: [116, 162, 218], hor: [202, 220, 236], haze: [194, 210, 226], amb: [255, 255, 255], light: .1, star: 0 },
  ];
  const TOD = {};
  const hourNow = () => {
    const q = new URLSearchParams(location.search), preset = { night: 23, dawn: 6.4, day: 12.5, dusk: 18.6 };
    if (q.has('hour')) return +q.get('hour') % 24;
    if (q.get('tod') in preset) return preset[q.get('tod')];
    const d = new Date(); return d.getHours() + d.getMinutes() / 60;
  };
  const setTOD = () => {
    const h = hourNow(), e = Math.sin((h - 6.25) / 12.5 * Math.PI) * (h > 6.25 && h < 18.75 ? 1 : 1.2);
    let i = 0; while (i < KEYS.length - 2 && e > KEYS[i + 1].e) i++;
    const A = KEYS[i], B = KEYS[i + 1], t = clamp((e - A.e) / (B.e - A.e));
    for (const k of ['top', 'mid', 'hor', 'haze', 'amb']) TOD[k] = mixC(A[k], B[k], t);
    TOD.light = lerp(A.light, B.light, t); TOD.star = lerp(A.star, B.star, t);
    TOD.e = e; TOD.am = h < 12;
    // evening: the sun sets behind us, so the eastern horizon turns pink over the blue earth shadow
    if (!TOD.am) { const w = 1 - smooth(.08, .3, Math.abs(e)); TOD.hor = mixC(TOD.hor, [206, 168, 186], w * .85); TOD.haze = mixC(TOD.haze, [170, 150, 170], w * .6); }
    TOD.day = smooth(-.12, .2, e); TOD.night = 1 - smooth(-.3, -.05, e);
    pin.style.setProperty('--day', TOD.day.toFixed(3));
    pin.dataset.sky = TOD.day > .5 ? 'day' : TOD.night > .5 ? 'night' : 'twilight';
    makeClouds();
  };

  /* ---- light sprites ---- */
  const sprite = (c) => {
    const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, `rgba(${c},.95)`); r.addColorStop(.35, `rgba(${c},.25)`); r.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s;
  };
  const S = { w: sprite('255,236,200'), y: sprite('255,196,0'), b: sprite('70,130,255'), r: sprite('255,60,50'), g: sprite('40,255,120'), a: sprite('255,150,40') };
  const stars = Array.from({ length: 260 }, () => ({ x: Math.random() * 2 - 1, y: Math.random(), s: Math.random() * 1.1 + .2, tw: Math.random() * 6 }));

  /* ---- clouds, lit for the current time of day ---- */
  let CS = [], cloudKey = '';
  const cloudSprite = (seed, lit, shade, under) => {
    let q = seed * 7919; const rnd = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
    const c = document.createElement('canvas'); c.width = 840; c.height = 480; const g = c.getContext('2d');
    for (let i = 0; i < 90; i++) {
      const t = rnd(), x = 100 + t * 640, hump = Math.sin(t * Math.PI);
      const y = 300 - hump * (80 + rnd() * 100) + (rnd() - .5) * 52, r = 26 + hump * (60 + rnd() * 70);
      const gr = g.createRadialGradient(x - r * .2, y - r * .35, r * .05, x, y, r);
      gr.addColorStop(0, rgb(lit, .78)); gr.addColorStop(.6, rgb(mixC(lit, shade, .5), .4)); gr.addColorStop(1, rgb(shade, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    g.globalCompositeOperation = 'source-atop';
    const sh = g.createLinearGradient(0, 60, 0, 460);
    sh.addColorStop(0, rgb(lit, .15)); sh.addColorStop(.55, rgb(shade, .45)); sh.addColorStop(1, rgb(under, .5));
    g.fillStyle = sh; g.fillRect(0, 0, 840, 480);
    return c;
  };
  function makeClouds() {
    const lit = mixC(mixC([214, 222, 244], [255, 214, 178], 1 - Math.abs(TOD.day * 2 - 1)), [255, 255, 255], smooth(.3, .8, TOD.day));
    const shade = mixC([34, 42, 66], [150, 160, 182], TOD.day), under = TOD.night > .5 ? [150, 84, 42] : mixC(TOD.haze, [120, 130, 150], .5);
    const key = [...lit, ...shade].map(v => v | 0).join();
    if (key === cloudKey) return; cloudKey = key;
    CS = Array.from({ length: 8 }, (_, i) => cloudSprite(i + 3, lit, shade, under));
  }
  const puffs = Array.from({ length: 90 }, (_, i) => ({ x: (Math.random() * 2 - 1) * 1800, y: 240 + Math.random() * 230, z: Math.random() * 4200, s: i % 8, w: 300 + Math.random() * 520 }));
  // Bengaluru on the horizon: buildings by day, windows by night
  const blocks = Array.from({ length: 170 }, () => ({ x: (Math.random() * 2 - 1) * 7000, z: 5200 + Math.random() * 7000, w: 25 + Math.random() * 60, h: 18 + Math.pow(Math.random(), 2.2) * 130 })).sort((a, b) => b.z - a.z);
  const city = Array.from({ length: 420 }, () => ({ x: (Math.random() * 2 - 1) * 9000, z: 2600 + Math.random() * 9000, c: Math.random() < .7 ? 'a' : Math.random() < .5 ? 'w' : 'r' }));
  const trees = Array.from({ length: 220 }, (_, i) => 7 + 6 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .63)) + (Math.random() * 3));

  /* ---- sky and textured ground on the GPU (WebGL2); falls back to flat colour ---- */
  const LOOP = 3200, MARK0 = 6;    // runway markings repeat every 3.2 km; lined up just short of the first threshold
  const GL = (() => {
    const gl = gcv && gcv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const vs = `#version 300 es
      void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
    const fs = `#version 300 es
      precision highp float;
      uniform vec2 uRes; uniform float uDPR, uHy, uBank, uF, uCamH, uTopY, uPool;
      uniform vec4 uOff;                       // grass, fields, runway, markings offsets along the runway (m)
      uniform vec3 uTop, uMid, uHor, uHaze, uAmb;
      uniform sampler2D tG, tF, tR, tM;
      out vec4 o;
      void main(){
        vec2 p = vec2(gl_FragCoord.x, uRes.y * uDPR - gl_FragCoord.y) / uDPR - vec2(uRes.x * .5, uHy);
        float c = cos(uBank), s = sin(uBank);
        vec2 q = vec2(c * p.x + s * p.y, -s * p.x + c * p.y);
        // sky
        float t = clamp(1. - q.y / uTopY, 0., 1.);
        vec3 sky = t < .62 ? mix(uTop, uMid, t / .62) : t < .93 ? mix(uMid, mix(uMid, uHor, .7), (t - .62) / .31) : mix(mix(uMid, uHor, .7), uHor, (t - .93) / .07);
        // ground: every pixel below the horizon is a point on flat earth
        float y = max(q.y, .35), z = uF * uCamH / y, X = q.x * z / uF;
        vec3 fl = texture(tF, vec2(X, z + uOff.y) / 819.2).rgb;
        vec3 gr = texture(tG, vec2(X, z + uOff.x) / 15.36).rgb;
        vec3 col = mix(fl, gr, clamp((260. - z) / 200., 0., 1.));
        float aa = fwidth(X);
        float twy = smoothstep(-201.5 - aa, -201.5 + aa, X) * (1. - smoothstep(-178.5 - aa, -178.5 + aa, X));
        col = mix(col, vec3(.337, .341, .353), twy);
        col = mix(col, vec3(.886, .714, .157), twy * clamp(.3 / max(aa, 1e-4), 0., 1.) * (1. - smoothstep(.15, .15 + aa, abs(X + 190.))));
        float loc = mod(z + uOff.w, ${LOOP}.);
        vec4 r = texture(tR, vec2((X + 45.) / 90., (z + uOff.z) / 100.));
        // no centreline through the threshold and designator: borrow plain asphalt from 1.5 m aside
        vec4 r2 = texture(tR, vec2((X + 46.5) / 90., (z + uOff.z) / 100.));
        r = mix(r, r2, (1. - step(.6, abs(X))) * clamp(step(loc, 85.) + step(${LOOP}. - 40., loc), 0., 1.));
        col = mix(col, r.rgb, r.a * step(abs(X), 45.));
        vec4 m = texture(tM, vec2((X + 22.5) / 45., loc / 600.));
        col = mix(col, m.rgb, m.a * step(abs(X), 22.5) * step(loc, 600.));
        col *= uAmb;
        col += uPool * vec3(1., .92, .78) * exp(-pow(X / 9., 2.) - pow((z - 60.) / 50., 2.));
        col = mix(col, uHaze, .97 * (1. - exp(-max(z - 60., 0.) / 1900.)));
        o = vec4(q.y > 0. ? col : sky, 1.);
      }`;
    const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    let prog;
    try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); }
    catch (err) { console.warn('runway: WebGL off', err); return null; }
    gl.useProgram(prog);
    const U = {}; ['uRes', 'uDPR', 'uHy', 'uBank', 'uF', 'uCamH', 'uTopY', 'uPool', 'uOff', 'uTop', 'uMid', 'uHor', 'uHaze', 'uAmb', 'tG', 'tF', 'tR', 'tM'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const tex = (unit, name, placeholder, wrapS, wrapT) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(placeholder));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(U[['tG', 'tF', 'tR', 'tM'][unit]], unit);
      const im = new Image(); im.decoding = 'async';
      im.onload = () => {
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      };
      im.src = `assets/runway/${name}.webp`;
    };
    tex(0, 'grass', [92, 106, 60, 255], gl.REPEAT, gl.REPEAT);
    tex(1, 'fields', [96, 106, 64, 255], gl.REPEAT, gl.REPEAT);
    tex(2, 'runway', [80, 81, 84, 255], gl.CLAMP_TO_EDGE, gl.REPEAT);
    tex(3, 'markings', [0, 0, 0, 0], gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE);
    const md = (a, b) => ((a % b) + b) % b, c3 = (k, v) => gl.uniform3f(U[k], v[0] / 255, v[1] / 255, v[2] / 255);
    return (hy, camH, f) => {
      gl.viewport(0, 0, gcv.width, gcv.height);
      gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDPR, DPR); gl.uniform1f(U.uHy, hy); gl.uniform1f(U.uBank, RW.bank);
      gl.uniform1f(U.uF, f); gl.uniform1f(U.uCamH, camH); gl.uniform1f(U.uTopY, -hy - H * .4);
      gl.uniform1f(U.uPool, camH < 40 ? .2 * TOD.night * (1 - camH / 40) : 0);
      const tr = RW.travel; gl.uniform4f(U.uOff, md(tr, 15.36), md(tr, 819.2), md(tr, 100), md(tr - MARK0, LOOP));
      c3('uTop', TOD.top); c3('uMid', TOD.mid); c3('uHor', TOD.hor); c3('uHaze', TOD.haze); c3('uAmb', TOD.amb);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  })();
  if (!GL && gcv) gcv.remove();

  let mx = .5; addEventListener('pointermove', e => { mx = e.clientX / innerWidth; });
  setTOD(); setInterval(setTOD, 60000);

  /* ---- flight model: scrolling opens the throttle, the aircraft follows with inertia ----
     The ground roll accelerates evenly from a standstill (about 3 s to rotate), then the
     climb eases in. Scrolling back rolls the aircraft back the same way. */
  const LIFT = .46, VR = 80;            // lift-off point in the sequence, rotate speed (m/s)
  let vf = 0, lastFp = -1;
  RW.LIFT = LIFT;
  const flight = (dt) => {
    const p = RW.target, prev = RW.fp;
    if (reduce || RW.snap || performance.now() < RW.skipUntil) { RW.fp = p; vf = 0; RW.snap = false; }
    else if (p > RW.fp + 1e-5) {
      const ground = RW.fp < LIFT;
      // constant acceleration, capped, with a braking curve so it never overshoots the scroll
      vf = Math.min(vf + (ground ? .1 : .12) * dt, ground ? .32 : .3, Math.sqrt(2 * .3 * (p - RW.fp)) + .01);
      RW.fp = Math.min(p, RW.fp + vf * dt);
    } else { vf = Math.max(0, vf - .4 * dt); RW.fp += (p - RW.fp) * (1 - Math.exp(-dt * 3.2)); }
    const rate = dt > 0 ? (RW.fp - prev) / dt : 0;
    const want = RW.fp < LIFT ? clamp(rate / .307 * VR, -40, VR + 5) : lerp(VR, 96, smooth(LIFT, 1, RW.fp));
    RW.speed = RW.tSpeed = lerp(RW.speed, want, 1 - Math.exp(-dt * 10));
    if (p < .002 && RW.fp < .002) RW.travel *= Math.exp(-dt * 2);   // back at the hold line
    if (RW.onFlight && Math.abs(RW.fp - lastFp) > 1e-5) { lastFp = RW.fp; RW.onFlight(RW.fp); }
    if (RW.onTick) RW.onTick(dt);
  };

  let last = performance.now(), Tm = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; Tm += dt;
    flight(dt);
    RW.travel = Math.max(0, RW.travel + RW.speed * dt * (reduce ? 0 : 1));
    RW.bank = lerp(RW.bank, RW.tBank + (mx - .5) * .05 + Math.sin(Tm * .4) * .004, .05);
    const cr = cv.getBoundingClientRect();
    if (cr.bottom < -60 || cr.top > innerHeight + 60) return;
    if (!W || !H || Math.abs(cv.clientWidth - W) > 2 || Math.abs(cv.clientHeight - H) > 2) size();
    if (!W || !H) return;

    // on the ground: wheel rumble that grows with speed and stops the moment the wheels leave,
    // and a slightly wider view as the speed builds
    const onGround = 1 - smooth(LIFT - .005, LIFT + .03, RW.fp);
    const rum = reduce ? 0 : onGround * clamp(Math.abs(RW.speed) / 70) * (mobile() ? 1.5 : 2.2);
    const shakeY = rum * (Math.sin(Tm * 47) * .8 + Math.sin(Tm * 83 + 1.3) * .45 + (Math.random() - .5) * .5);
    RW.bank += rum * .0009 * Math.sin(Tm * 29);
    const camH = 3.2 + RW.climb, f = H * 1.1 * (1 - .07 * clamp(RW.speed / 90)), hy = H * .6 + RW.pitch * H * .62 + shakeY;
    const N = TOD.night, D = TOD.day;
    if (GL) GL(hy, camH, f);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, hy); ctx.rotate(RW.bank);
    const R = Math.hypot(W, H) * 1.2;
    let g;

    if (!GL) {   // flat sky and ground when WebGL2 is unavailable
      g = ctx.createLinearGradient(0, -hy - H * .4, 0, 0);
      g.addColorStop(0, rgb(TOD.top)); g.addColorStop(.62, rgb(TOD.mid)); g.addColorStop(1, rgb(TOD.hor));
      ctx.fillStyle = g; ctx.fillRect(-R, -R, R * 2, R);
      g = ctx.createLinearGradient(0, 0, 0, H * .6);
      g.addColorStop(0, rgb(TOD.haze)); g.addColorStop(1, rgb(mixC([84, 96, 58], [0, 0, 0], 1 - TOD.amb[0] / 255)));
      ctx.fillStyle = g; ctx.fillRect(-R, 0, R * 2, R);
    }

    /* stars, moon, sun */
    if (TOD.star > .01) {
      ctx.fillStyle = '#fff';
      for (const s of stars) { ctx.globalAlpha = TOD.star * (.35 + .35 * Math.sin(Tm * 1.5 + s.tw)) * clamp(s.y * 3); ctx.fillRect(s.x * W * .9, -s.y * (hy + H * .3) - 4, s.s, s.s); }
      ctx.globalAlpha = 1;
      const mxp = W * .3, myp = -Math.max(H * .32, hy * .62), mg = ctx.createRadialGradient(mxp, myp, 0, mxp, myp, 110);
      mg.addColorStop(0, `rgba(255,250,235,${.95 * N})`); mg.addColorStop(.1, `rgba(244,240,226,${.9 * N})`); mg.addColorStop(.12, `rgba(200,210,240,${.18 * N})`); mg.addColorStop(1, 'rgba(120,140,200,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mxp, myp, 110, 0, 7); ctx.fill();
    }
    // sun: ahead of us in the morning, behind us in the afternoon (only its light shows)
    if (TOD.am && TOD.e > -.08) {
      const sx = W * .2, sy = -f * Math.tan(Math.asin(clamp(TOD.e, -1, 1)) * .95), warm = 1 - smooth(0, .35, TOD.e);
      let sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * .9);
      sg.addColorStop(0, rgb(mixC([255, 246, 228], [255, 190, 120], warm), .5)); sg.addColorStop(.25, rgb(mixC([255, 240, 220], [255, 150, 80], warm), .14)); sg.addColorStop(1, 'rgba(255,160,90,0)');
      ctx.fillStyle = sg; ctx.fillRect(-R, -R, R * 2, R);
      sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 26);
      sg.addColorStop(0, 'rgba(255,255,250,1)'); sg.addColorStop(.55, rgb(mixC([255, 252, 240], [255, 214, 160], warm), 1)); sg.addColorStop(1, 'rgba(255,230,190,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 26, 0, 7); ctx.fill();
    } else if (D > .3) {
      const sg = ctx.createRadialGradient(-W * .6, -hy - H * .2, 0, -W * .6, -hy - H * .2, H * 1.1);
      sg.addColorStop(0, `rgba(255,250,236,${.3 * D})`); sg.addColorStop(1, 'rgba(255,250,236,0)');
      ctx.fillStyle = sg; ctx.fillRect(-R, -R, 2 * R, R);
    }

    /* skyline and tree line, faded into the haze by distance */
    const P = (x, z) => [f * x / z, f * camH / z];
    const bldg = mixC([118, 122, 128], [24, 26, 34], N), amb = TOD.amb.map(v => v / 255);
    const bl = 1 - smooth(60, 260, camH);
    if (bl > 0) for (const b of blocks) {
      const k = .5 + .45 * (b.z - 5200) / 7000, c = mixC(bldg.map((v, i) => v * (.4 + .6 * amb[i])), TOD.haze, k);
      const x0 = f * (b.x - b.w / 2) / b.z, x1 = f * (b.x + b.w / 2) / b.z; if (x1 < -R || x0 > R) continue;
      const yb = f * camH / b.z, yt = f * (camH - b.h) / b.z;
      ctx.fillStyle = rgb(c, bl); ctx.fillRect(x0, yt, Math.max(1, x1 - x0), yb - yt + .5);
    }
    const tl = 1 - smooth(25, 120, camH);
    if (tl > 0) {
      const tz = 1300, tc = mixC(mixC([54, 70, 44], [10, 12, 16], N).map((v, i) => v * (.5 + .5 * amb[i])), TOD.haze, .45);
      ctx.globalAlpha = tl; ctx.fillStyle = rgb(tc); ctx.beginPath();
      const xs = R * tz / f, n = trees.length; ctx.moveTo(-R, f * camH / tz);
      for (let i = 0; i <= n; i++) { const X = -xs + 2 * xs * i / n; ctx.lineTo(f * X / tz, f * (camH - (Math.abs(X) < 260 ? 0 : trees[i % n])) / tz); }
      ctx.lineTo(R, f * camH / tz); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }

    /* lights: bright glows at night, small fixtures by day */
    const near = 1.2, far = 4200, Lg = TOD.light;
    ctx.globalCompositeOperation = 'lighter';
    const streak = Math.min(40, RW.speed * .35) * N;
    const lightRow = (x, spacing, maxZ, spr, k, alt, phase = 0) => {
      const o = (RW.travel + phase) % spacing;
      for (let z = spacing - o; z < maxZ; z += spacing) {
        if (z < near) continue;
        const p = P(x, z);
        const s = Math.min(46, k / z * (6 / Math.sqrt(camH + 3)) * H / 900) * (.35 + .65 * Lg);
        if (s < .6) continue;
        const sp = alt && Math.floor((z + RW.travel) / spacing) % 2 ? S.r : spr;
        if (streak > 3 && z < 900) {
          const q = P(x, z + streak);
          for (let i = 0; i < 4; i++) { const t = i / 3; ctx.globalAlpha = Lg * (1 - t * .7); ctx.drawImage(sp, lerp(p[0], q[0], t) - s / 2, lerp(p[1], q[1], t) - s / 2, s, s); }
        } else { ctx.globalAlpha = Lg; ctx.drawImage(sp, p[0] - s / 2, p[1] - s / 2, s, s); }
      }
      ctx.globalAlpha = 1;
    };
    lightRow(-23.5, 60, far, S.w, 900);
    lightRow(23.5, 60, far, S.w, 900);
    lightRow(0, 15, 1400, S.w, 220, true);
    lightRow(-177, 30, 2200, S.b, 700);
    lightRow(-203, 30, 2200, S.b, 700, 15);
    // green threshold bar across each runway start
    const k0 = Math.floor((RW.travel - MARK0) / LOOP);
    for (let k = k0; k < k0 + 3; k++) {
      const z = MARK0 + k * LOOP - RW.travel + 2; if (z < near || z > far) continue;
      const s = Math.min(30, 500 / z * H / 900) * (.35 + .65 * Lg); ctx.globalAlpha = Lg;
      for (let x = -22; x <= 22; x += 3) { const p = P(x, z); ctx.drawImage(S.g, p[0] - s / 2, p[1] - s / 2, s, s); }
      ctx.globalAlpha = 1;
    }
    if (N > .02) {
      for (const c of city) { const p = P(c.x, c.z); const s = Math.max(1.2, 2400 / c.z); ctx.globalAlpha = N * (.5 + .5 * Math.sin(Tm * 2 + c.x)); ctx.drawImage(S[c.c], p[0] - s / 2, p[1] - s / 2, s, s); }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      g = ctx.createLinearGradient(0, -50, 0, 30);   // warm city glow on the horizon
      g.addColorStop(0, 'rgba(255,140,60,0)'); g.addColorStop(.6, `rgba(255,140,60,${.14 * N})`); g.addColorStop(1, 'rgba(255,140,60,0)');
      ctx.fillStyle = g; ctx.fillRect(-R, -50, R * 2, 80);
    }
    ctx.globalCompositeOperation = 'source-over';

    /* cloud layer (240 to 470 m): overhead at take-off, fly-through on the climb, below us at the end */
    const zs = [];
    for (const c of puffs) { const z = (((c.z - RW.cloud - Tm * 4) % 4200) + 4200) % 4200 + 20; zs.push([z, c]); }
    zs.sort((a, b) => b[0] - a[0]);
    const lowA = lerp(.22, .55, D);
    for (const [z, c] of zs) {
      const w = f * c.w / z, h = w * .57, sx = f * c.x / z, sy = f * (camH - c.y) / z;
      if (sx + w / 2 < -R || sx - w / 2 > R || sy - h / 2 > R || sy + h / 2 < -R) continue;
      const a = clamp((4200 - z) / 1200) * clamp((z - 20) / 160) * (camH < 60 ? lowA : .95);
      if (a < .01) continue;
      ctx.globalAlpha = a; ctx.drawImage(CS[c.s], sx - w / 2, sy - h / 2, w, h);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // speed vignette and cloud fog
    if (RW.speed > 30) {
      const v = ctx.createRadialGradient(W / 2, H * .55, H * .25, W / 2, H * .55, H * .9);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${clamp((RW.speed - 30) / 90) * lerp(.6, .3, D)})`);
      ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    }
    if (RW.fog > 0) { ctx.fillStyle = rgb(mixC([150, 162, 190], [226, 230, 236], D), RW.fog); ctx.fillRect(0, 0, W, H); }
  }
  requestAnimationFrame(frame);
})();

/* =========================================================
   DEPARTURES BOARD
   ========================================================= */
const board = $('#board');
const modClick = e => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1;
// on phones, wrap flap tiles at word boundaries (pad each line to the row width)
const flapCols = () => { const d = $('.c-txt'); if (!d) return 20; const fs = parseFloat(getComputedStyle(d).fontSize); return Math.max(8, Math.floor(d.clientWidth / (fs * .76))); };
const flapText = f => {
  if (!mobile()) return f.title;
  const cols = flapCols(), lines = [''];
  f.title.toUpperCase().split(' ').forEach(w => { const cur = lines[lines.length - 1]; if (cur && (cur + ' ' + w).length > cols) lines.push(w); else lines[lines.length - 1] = cur ? cur + ' ' + w : w; });
  return lines.map(l => l.padEnd(cols, ' ')).join('').trimEnd();
};
const flapLen = f => mobile() ? flapText(f).length : 20;
const BOARD = MAIN;
const coarse = matchMedia('(pointer: coarse)').matches;
// expand a board row downward to show its cover and headline figure
let boardRefresh = 0;
const boardChanged = () => { clearTimeout(boardRefresh); if (hasGSAP) boardRefresh = setTimeout(() => ScrollTrigger.refresh(), 600); };
function openRow(row) {
  if (row.classList.contains('open')) return;
  $$('.flight.open').forEach(r => r !== row && r.classList.remove('open'));
  row.classList.add('open'); boardChanged();
}
function closeRow(row) { if (row.classList.contains('open')) { row.classList.remove('open'); boardChanged(); } }
BOARD.forEach((f, i) => {
  const row = document.createElement('a');
  row.className = 'board-row flight'; row.href = caseUrl(f); row.setAttribute('role', 'listitem');
  row.dataset.cursor = 'OPEN'; row.dataset.i = i;
  row.innerHTML = `<span class="c-year">${f.year}</span><span class="c-no">${f.no}</span><span class="c-dest"><span class="c-txt"><span class="flapword"></span></span></span><span class="c-op">${f.op}</span><span class="c-gate">${f.gate}</span><span class="status ${f.st}">${f.status}</span><span class="c-more" aria-hidden="true"><span class="c-more-in"><img class="c-shot" src="assets/work/${f.id}.webp" alt="" width="240" height="160" loading="lazy" decoding="async"/><span class="c-kpi"><span class="c-desc">${f.sub}</span><b>${f.kpi}</b><small>${f.kpiL}</small></span><span class="c-cta">Open case study →</span></span></span>`;
  row.querySelector('.flapword').innerHTML = Array.from({ length: flapLen(f) }, () => '<span class="ft blank"><b> </b></span>').join('');
  row.setAttribute('aria-label', `${f.no} ${f.title}: ${f.sub} ${f.op}, gate ${f.gate}, ${f.status}`);
  let dwell = 0, intent = 0;
  row.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(dwell); clearTimeout(intent); dwell = setTimeout(() => PA.flight(f.id), 380); intent = setTimeout(() => openRow(row), 140); });
  row.addEventListener('pointerleave', e => { clearTimeout(dwell); clearTimeout(intent); if (e.pointerType === 'mouse') closeRow(row); });
  row.addEventListener('focus', () => { if (row.matches(':focus-visible')) { PA.flight(f.id); openRow(row); } });
  row.addEventListener('blur', () => closeRow(row));
  row.addEventListener('click', e => {
    clearTimeout(dwell); if (modClick(e)) return; e.preventDefault();
    // touch: the first tap opens the details, a tap on the open row boards
    if (coarse && !row.classList.contains('open')) { openRow(row); return; }
    const r = row.getBoundingClientRect(); boardFlight(f, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  });
  board.appendChild(row);
});
$('#boardHint').textContent = coarse ? 'Tap a project for details, tap again to open it' : 'Point at a project for details, click to open it';
const flapIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; flapIO.unobserve(e.target);
  const i = +e.target.dataset.i;
  e.target.querySelector('.flapword').style.maxWidth = mobile() ? `${flapCols() * .76}em` : '';
  flapTo(e.target.querySelector('.flapword'), flapText(BOARD[i]), { len: flapLen(BOARD[i]), delay: (i % MAIN.length) * 90, step: 28 });
}), { threshold: .6 });
$$('.flight').forEach(r => flapIO.observe(r));
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); flapTo($('.board-title .flapword'), 'WORK', { yellow: true, step: 55 }); } }, { threshold: .4 }).observe($('.board-title'));

// boarding transition → case study
function boardFlight(f, x, y) {
  const w = $('#wipe');
  $('#wipeTitle').textContent = f.title;
  $('#wipeMeta').textContent = `${f.no} · GATE ${f.gate} · ${f.op}`;
  w.style.setProperty('--wx', `${x}px`); w.style.setProperty('--wy', `${y}px`);
  PA.stop(); Sound.on && Sound.chime();
  const go = () => { location.href = caseUrl(f); };
  if (hasGSAP) gsap.fromTo(w, { clipPath: `circle(0% at ${x}px ${y}px)` }, { clipPath: `circle(150% at ${x}px ${y}px)`, duration: .9, ease: 'expo.inOut', onComplete: () => setTimeout(go, 650) });
  else go();
}
addEventListener('pageshow', () => { const w = $('#wipe'); w.style.clipPath = ''; });

/* =========================================================
   Shared: piecewise "travel → hold → travel" motion
   ========================================================= */
function holdPath(p, start, centers, end, travel = 1, hold = .7) {
  const vals = [start], w = [];
  centers.forEach(c => { vals.push(c, c); w.push(travel, hold); });
  vals.push(end); w.push(travel);
  const total = w.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < w.length; i++) {
    const p0 = acc / total, p1 = (acc + w[i]) / total;
    if (p <= p1 || i === w.length - 1) return lerp(vals[i], vals[i + 1], smooth(p0, p1, p));
    acc += w[i];
  }
  return end;
}

/* =========================================================
   FLIGHT PATH — dot-matrix India, camera follows the plane
   ========================================================= */
const svgNS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs, parent) => { const e = document.createElementNS(svgNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
// Official outline of India (incl. Aksai Chin, Shaksgam, Gilgit-Baltistan) — clockwise from Sir Creek, [lon, lat]
const INDIA = [
  [68.25,23.65],[68.6,23.25],[68.95,22.95],[69.35,22.83],[69.75,22.85],[70.15,23.0],[70.45,22.92],[70.25,22.65],[69.9,22.5],[69.5,22.4],[69.08,22.45],[68.97,22.2],[69.25,21.9],[69.6,21.62],[70.0,21.25],[70.37,20.9],[70.98,20.7],[71.4,20.85],[71.8,21.1],[72.15,21.6],[72.4,22.05],[72.62,22.3],[72.75,21.95],[72.6,21.65],[72.65,21.15],[72.85,20.65],[72.83,20.3],[72.75,19.8],[72.82,19.0],[72.95,18.5],[73.1,17.9],[73.3,17.0],[73.45,16.3],[73.7,15.6],[74.05,14.9],[74.45,14.1],[74.75,13.2],[74.85,12.85],[75.05,12.45],[75.35,11.9],[75.75,11.3],[75.92,10.8],[76.2,10.1],[76.32,9.5],[76.6,8.85],[76.95,8.45],[77.3,8.15],[77.55,8.07],[77.95,8.45],[78.15,8.8],[78.35,9.15],[78.95,9.25],[79.3,9.3],[78.95,9.75],[79.3,10.25],[79.85,10.3],[79.85,10.8],[79.8,11.4],[79.85,12.0],[80.15,12.6],[80.3,13.1],[80.3,13.7],[80.15,14.3],[80.05,15.0],[80.3,15.6],[80.9,15.85],[81.2,16.15],[81.7,16.35],[82.3,16.55],[82.35,17.0],[82.95,17.4],[83.4,17.75],[84.0,18.25],[84.6,18.95],[85.2,19.45],[85.85,19.8],[86.4,20.05],[86.75,20.35],[86.95,20.8],[87.05,21.35],[87.5,21.6],[87.95,21.75],[88.25,21.55],[88.65,21.6],[89.05,21.65],
  [89.05,22.2],[88.95,22.9],[88.6,23.5],[88.75,24.1],[88.05,24.45],[88.35,24.95],[88.55,25.25],[88.95,25.25],[88.75,25.65],[88.25,25.85],[88.1,26.25],[88.2,26.55],
  [88.6,26.35],[89.05,26.3],[89.45,26.0],[89.85,25.75],[89.85,25.3],
  [90.4,25.15],[91.2,25.15],[92.0,25.1],[92.45,24.9],[92.35,24.4],[92.1,24.35],[91.85,24.15],[91.4,24.1],[91.15,23.6],[91.35,23.1],[91.65,22.95],[91.95,23.45],[92.2,23.7],
  [92.3,23.1],[92.35,22.45],[92.6,21.95],[92.95,22.05],[93.2,22.6],[93.4,23.2],[93.5,23.95],
  [94.15,23.85],[94.55,24.6],[94.75,25.4],[95.25,26.0],[95.25,26.6],[96.1,27.25],[96.9,27.25],[97.3,27.9],[96.95,28.35],[96.5,28.75],[96.35,29.25],[96.05,29.45],
  [95.4,29.05],[94.65,29.3],[94.0,28.9],[93.3,28.6],[92.6,28.1],[92.2,27.85],[91.65,27.75],
  [91.75,27.3],[92.1,26.85],[91.5,26.8],[90.7,26.75],[90.0,26.85],[89.2,26.75],[88.85,27.1],
  [88.85,27.85],[88.6,28.1],[88.15,27.85],[88.05,27.3],[88.1,26.6],
  [87.5,26.4],[86.7,26.45],[86.0,26.6],[85.2,26.85],[84.6,27.35],[84.0,27.5],[83.3,27.35],[82.7,27.5],[82.0,27.9],[81.3,28.2],[80.6,28.6],[80.05,28.85],
  [80.35,29.6],[80.6,30.0],[81.0,30.25],
  [80.4,30.55],[79.85,30.95],[79.2,31.4],[78.8,31.8],[78.75,32.45],[79.3,32.55],[79.55,32.75],
  [79.4,33.2],[80.1,33.6],[80.3,34.3],[80.05,35.05],[80.3,35.6],[79.95,35.95],[79.1,36.1],[78.2,36.0],
  [77.8,35.95],[77.0,35.95],[76.6,36.4],[75.9,36.75],[75.4,37.0],[74.8,37.05],[74.4,36.95],
  [73.8,36.9],[73.0,36.85],[72.55,36.55],[72.6,36.0],[73.1,35.6],[73.6,35.0],[73.7,34.5],[73.4,34.2],[73.55,33.8],[73.75,33.3],[74.0,32.95],[74.4,32.75],[74.65,32.5],
  [75.0,32.4],[75.35,32.25],[75.1,31.95],[74.7,31.75],[74.55,31.35],[74.6,31.0],[74.4,30.75],[74.0,30.35],[73.6,30.0],[73.3,29.55],[73.0,29.2],[72.6,28.85],[72.2,28.4],[71.6,27.95],[70.95,27.85],[70.55,27.6],[70.05,27.2],[69.6,26.85],[69.5,26.4],[70.1,26.1],[70.2,25.7],[70.6,25.1],[70.95,24.6],[70.2,24.35],[69.2,24.3],[68.8,24.3],[68.75,23.95]
];
const ISLANDS = [
  [[92.2,13.65],[93.1,13.6],[93.0,12.4],[92.95,11.5],[92.7,10.5],[92.4,10.6],[92.5,11.6],[92.6,12.3],[92.2,13.0]],
  [[93.5,9.25],[93.95,8.8],[93.95,7.6],[93.85,6.75],[93.55,6.9],[93.65,7.9],[93.4,8.6]]
];
const LAKSHADWEEP = [[72.65,10.55],[73.0,11.2],[72.2,11.1],[72.75,10.85],[72.6,8.3]];
const CITY = { TIR: { ll: [79.42, 13.63], name: 'Tirupati' }, IXC: { ll: [76.79, 30.73], name: 'Ropar · Chandigarh' }, BLR: { ll: [77.59, 12.97], name: 'Bengaluru' }, GAU: { ll: [91.59, 26.11], name: 'Guwahati' } };
const proj = ([lon, lat]) => [(lon - 67.2) * 18.6 + 30, (37.6 - lat) * 19.4 + 12];
const unproj = (x, y) => [(x - 30) / 18.6 + 67.2, 37.6 - (y - 12) / 19.4];
const km = (a, b) => { const r = Math.PI / 180, [l1, p1] = a, [l2, p2] = b; const h = Math.sin((p2 - p1) * r / 2) ** 2 + Math.cos(p1 * r) * Math.cos(p2 * r) * Math.sin((l2 - l1) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };

const map = $('#routeMap');
const R = { segs: [], cum: [0], total: 0, km: [0], vb: [0, 0, 640, 640], tvb: [0, 0, 640, 640], leg: -1 };
(() => {
  const polys = [INDIA, ...ISLANDS].map(pl => pl.map(proj));
  const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const g = mk('g', {}, map);
  R.dots = [];
  const STEP = 6.5;
  for (let y = 3; y < 640; y += STEP) for (let x = 3; x < 640; x += STEP) if (polys.some(pl => inPoly(pl, x, y))) R.dots.push([x, y, mk('circle', { cx: x, cy: y, r: 1.75, class: 'land' }, g)]);
  LAKSHADWEEP.forEach(ll => { const [x, y] = proj(ll); R.dots.push([x, y, mk('circle', { cx: x, cy: y, r: 1.5, class: 'land' }, g)]); });

  const pts = LEGS.map(l => proj(CITY[l.code].ll));
  R.pts = pts;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    const s = (i % 2 ? 1 : -1) * (len < 40 ? 1.2 : .22);
    const cx = (x1 + x2) / 2 - dy * s - (len < 40 ? 30 : 0), cy = (y1 + y2) / 2 + dx * s - (len < 40 ? 20 : 0);
    const seg = mk('path', { d: `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}` }, map);
    const L = seg.getTotalLength(); seg.remove();
    R.segs.push(L); R.total += L; R.cum.push(R.total);
    R.km.push(R.km[i - 1] + km(CITY[LEGS[i - 1].code].ll, CITY[LEGS[i].code].ll));
    d += ` Q${cx} ${cy} ${x2} ${y2}`;
  }
  mk('path', { d, class: 'ghost' }, map);
  R.trail = mk('path', { d, class: 'trail' }, map);
  R.trail.style.strokeDasharray = R.total; R.trail.style.strokeDashoffset = R.total;

  R.city = {};
  Object.entries(CITY).forEach(([code, c]) => {
    const [x, y] = proj(c.ll), left = code === 'BLR' || code === 'IXC';
    const cg = mk('g', { class: 'city' }, map);
    mk('circle', { cx: x, cy: y, r: 4, class: 'halo' }, cg);
    mk('circle', { cx: x, cy: y, r: 4.5, class: 'core' }, cg);
    const tx = left ? x - 10 : x + 10, anchor = left ? 'end' : 'start';
    mk('text', { x: tx, y: y - 2, 'text-anchor': anchor }, cg).textContent = code;
    mk('text', { x: tx, y: y + 9, 'text-anchor': anchor, class: 'sub' }, cg).textContent = c.name.toUpperCase();
    R.city[code] = cg;
  });
  R.plane = mk('path', { d: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z', class: 'plane' }, map);

  // boarding-pass stubs, one per leg
  const wrap = $('#stubs');
  LEGS.forEach((l, i) => {
    const s = document.createElement('div');
    s.className = 'stub'; s.style.zIndex = i;
    const from = i ? LEGS[i - 1].code : '';
    s.innerHTML = `<div class="stub-main">
      <div class="stub-top"><span>NAVEEN AIRWAYS</span><span>${i ? `LEG <b>0${i}</b> / 04` : '<b>ORIGIN</b>'}</span></div>
      <div class="stub-route">${i ? `<b>${from}</b><i></i>` : ''}<b>${l.code}</b></div>
      <h3>${l.title}</h3><p>${l.text}</p><span class="year">${l.year}</span>
      <span class="stamp-arr">${i ? 'ARRIVED' : 'DEPARTED'}</span>
    </div><div class="stub-side">NV-${l.year.slice(0, 4)} · SEAT 01A</div>`;
    wrap.appendChild(s);
  });
  R.stubs = $$('.stub', wrap);

  // camera easing loop
  (function cam() {
    for (let i = 0; i < 4; i++) R.vb[i] = lerp(R.vb[i], R.tvb[i], .08);
    map.setAttribute('viewBox', R.vb.map(v => v.toFixed(1)).join(' '));
    requestAnimationFrame(cam);
  })();
})();

function setStubs(a) {
  R.stubs.forEach((s, i) => {
    const k = a - i;
    if (k < 0) { s.style.transform = 'translateX(115%) rotate(8deg)'; s.style.opacity = 0; s.classList.remove('landed'); }
    else if (k === 0) { s.style.transform = 'none'; s.style.opacity = 1; s.style.filter = 'none'; setTimeout(() => R.leg === a && s.classList.add('landed'), 350); }
    else { s.style.transform = `translateY(${-k * 18}px) scale(${1 - k * .05}) rotate(${-k * 2.2}deg)`; s.style.opacity = k > 3 ? 0 : 1; s.style.filter = `brightness(${1 - k * .18})`; s.classList.add('landed'); }
  });
}

function updateRoute(p) {
  const L = clamp(p / .9) * R.total;                    // last 10% = zoom out to the whole route
  R.trail.style.strokeDashoffset = R.total - L;
  const pt = R.trail.getPointAtLength(Math.max(.1, L)), pt2 = R.trail.getPointAtLength(Math.min(R.total, L + 1.5));
  const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
  R.plane.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${ang + 90}) scale(.9) translate(-12 -12)`);

  let leg = 0; while (leg < R.segs.length && L >= R.cum[leg + 1] - .5) leg++;
  if (leg !== R.leg) {
    R.leg = leg; setStubs(leg);
    Object.values(R.city).forEach(c => c.classList.remove('on', 'done'));
    LEGS.slice(0, leg).forEach(l => R.city[l.code].classList.add('done'));
    R.city[LEGS[leg].code].classList.add('on');
    if (Sound.on) Sound.flap();
  }
  // camera: frame the current leg, then pull back to all of India
  const a = R.pts[Math.min(leg, R.pts.length - 1)], b = R.pts[Math.min(leg + 1, R.pts.length - 1)];
  const minX = Math.min(a[0], b[0], pt.x), maxX = Math.max(a[0], b[0], pt.x), minY = Math.min(a[1], b[1], pt.y), maxY = Math.max(a[1], b[1], pt.y);
  const size = Math.max(250, maxX - minX + 150, maxY - minY + 150);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const leg_vb = [cx - size / 2, cy - size / 2, size, size];
  const z = smooth(.9, 1, p);
  R.tvb = leg_vb.map((v, i) => lerp(v, [0, 0, 640, 640][i], z));

  // light up land under the flight path
  for (const [x, y, el] of R.dots) if (!el._lit && Math.hypot(x - pt.x, y - pt.y) < 34) { el._lit = 1; el.classList.add('lit'); }
  const [lon, lat] = unproj(pt.x, pt.y);
  $('#rLeg').textContent = L < 2 ? 'ORIGIN · TIR' : leg < R.segs.length ? `LEG ${leg + 1}/4 · ${LEGS[leg].code} → ${LEGS[leg + 1].code}` : 'ARRIVED · BLR';
  $('#rCoord').textContent = `${lat.toFixed(2)}°N · ${lon.toFixed(2)}°E`;
  const segFrac = leg < R.segs.length ? (L - R.cum[leg]) / R.segs[leg] : 0;
  const flown = R.km[leg] + (leg < R.segs.length ? (R.km[leg + 1] - R.km[leg]) * clamp(segFrac) : 0);
  $('#rDist').textContent = `${String(Math.round(flown)).padStart(4, '0')} KM FLOWN`;
}
updateRoute(0);

/* =========================================================
   BAGGAGE CLAIM — suitcases on a reclaim belt
   ========================================================= */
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
const bagTrack = $('#bagTrack');
if (bagTrack) BAGS.forEach((b, i) => {
  const el = document.createElement('div');
  el.className = 'bag'; el.style.setProperty('--c', b.c);
  const packed = b.items.map((t, k) => `<div class="pk" style="--k:${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t] || ''}</svg><span>${t}</span></div>`).join('');
  const stickers = b.st.map(([t, bg, fg, r, l, top]) => `<span class="sticker" style="background:${bg};color:${fg};--r:${r};left:${l};top:${top}">${t}</span>`).join('');
  el.innerHTML = `<div class="bag-label"><span class="mono">BAG 0${i + 1} · 5 ITEMS PACKED</span><h3>${b.name}</h3></div>
    <div class="case"><i class="handle"></i>
      <div class="inside"><div class="packed">${packed}</div><i class="strap s-a"></i><i class="strap s-b"></i></div>
      <div class="lid"><div class="lid-out">${stickers}</div><div class="lid-in"><span class="mono">MESH POCKET</span></div></div>
      <div class="ltag"><b>${b.tag}</b>${b.name.split(' ')[0].toUpperCase()}</div><i class="wheel w1"></i><i class="wheel w2"></i></div>`;
  bagTrack.appendChild(el);
});
const bagEls = bagTrack ? $$('.bag', bagTrack) : [];
let lastBagOpen = -1;
function updateBags(p) {
  const vw = innerWidth, w = bagEls[0].offsetWidth;
  const centers = bagEls.map(b => vw / 2 - (b.offsetLeft + w / 2));
  const x = holdPath(p, vw + 40, centers, -bagTrack.scrollWidth - 40, 1, 1);
  bagTrack.style.transform = `translate3d(${x}px,0,0)`;
  $('#beltSlats').style.backgroundPosition = `${x}px 0`;
  bagEls.forEach((b, i) => {
    const d = (x + b.offsetLeft + w / 2 - vw / 2) / vw;
    const o = 1 - clamp((Math.abs(d) - .02) * 5);
    b.style.setProperty('--o', o.toFixed(3));
    if (o > .9 && lastBagOpen !== i) { lastBagOpen = i; Sound.on && Sound.flap(); }
  });
}

/* =========================================================
   PASSPORT — ICAO 9303 machine-readable zone with real check digits
   ========================================================= */
(() => {
  const val = c => c === '<' ? 0 : /[0-9]/.test(c) ? +c : c.charCodeAt(0) - 55;
  const cd = str => String([...str].reduce((sum, c, i) => sum + val(c) * [7, 3, 1][i % 3], 0) % 10);
  const doc = 'NT2026DES', dob = '<<<<<<', exp = '301231', pers = '<'.repeat(14);
  const l1 = ('P<IND' + 'UMMIREDDYGARI<<NAVEEN').padEnd(44, '<');
  const part = doc + cd(doc) + 'IND' + dob + cd(dob) + '<' + exp + cd(exp) + pers + cd(pers);
  const comp = cd(doc + cd(doc) + dob + cd(dob) + exp + cd(exp) + pers + cd(pers));
  $('#mrz').textContent = l1 + String.fromCharCode(10) + part + comp;
  const d = new Date();
  $('#ppToday').textContent = `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleString('en-GB', { month: 'short' }).toUpperCase()} ${d.getFullYear()}`;
})();

// identity tilt
if (fine) $$('[data-tilt]').forEach(c => {
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateX(${-py * 10}deg) rotateY(${px * 12}deg)`; });
  c.addEventListener('pointerleave', () => { c.style.transform = ''; });
});

/* =========================================================
   BOOT SEQUENCE
   ========================================================= */
let lenis = null;
function boot() {
  const bars = $('#bootBarcode');
  let h = '';
  for (let i = 0; i < 30; i++) h += `<i style="flex:${1 + (Math.random() * 3 | 0)}"></i><span style="flex:${1 + (Math.random() * 2 | 0)}"></span>`;
  bars.innerHTML = h;
  const pct = $('#bootPct'), t0 = performance.now(), dur = reduce ? 200 : 1900;
  (function step(now) {
    const p = Math.min((now - t0) / dur, 1);
    pct.textContent = String(Math.round((1 - Math.pow(1 - p, 3)) * 100)).padStart(3, '0');
    if (p < 1) return requestAnimationFrame(step);
    $('#bootPass').classList.add('scanned');
    const st = $('#bootStatus'); st.textContent = '✓ BOARDING APPROVED'; st.classList.add('ok');
    $('#bootChoice').classList.add('show');
  })(t0);

  const finish = (choice, animate) => {
    try { localStorage.setItem('nt-board', choice); } catch (e) {}
    const withSound = choice === 'sound';
    setSound(withSound, animate);
    removeEventListener('keydown', keys, true);
    const done = () => {
      $('#boot').style.display = 'none';
      document.body.classList.remove('is-booting');
      lenis && lenis.start();
      hasGSAP && ScrollTrigger.refresh();
      const flapName = () => {
        flapTo($$('.rw-title .flapword')[0], 'NAVEEN', { step: 60, vol: 2.2 });
        flapTo($$('.rw-title .flapword')[1], 'UMMIREDDYGARI', { step: 45, delay: 260, vol: 2.2 });
      };
      flapName();
      // before the first click the browser keeps the flaps silent, so flip the name again, with sound, on that click
      if (!Sound.unlocked) Sound.ready().then(() => { if (Sound.on && scrollY < innerHeight * .5) flapName(); });
      $('.hud-logo').focus({ preventScroll: true });
      if (withSound) { PA.heard.add('welcome'); setTimeout(() => PA.welcome(), 900); }
    };
    if (!animate || !hasGSAP || reduce) return done();
    gsap.timeline({ onComplete: done })
      .to('#bootChoice', { autoAlpha: 0, y: 20, duration: .3 })
      .to('.bp-left', { xPercent: -140, rotate: -14, y: 60, duration: 1, ease: 'expo.in' }, '<.1')
      .to('.bp-right', { xPercent: 260, rotate: 18, y: -40, duration: 1, ease: 'expo.in' }, '<')
      .to('#boot', { autoAlpha: 0, duration: .5 }, '-=.25');
  };
  const btns = $$('#bootChoice [data-board]');
  const keys = e => {
    if (e.key === 'Escape') { e.preventDefault(); finish(soundPref === 'off' ? 'silent' : 'sound', false); }
    if (e.key === 'Tab') { const i = btns.indexOf(document.activeElement); e.preventDefault(); btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus(); }
  };
  addEventListener('keydown', keys, true);
  btns.forEach(b => b.addEventListener('click', () => finish(b.dataset.board, true)));
  btns[0].focus({ preventScroll: true });
  // returning visitors skip the scan; sound stays on unless they turned it off, and starts on their first click
  let saved = null; try { saved = localStorage.getItem('nt-board'); } catch (e) {}
  if (saved) setTimeout(() => finish(soundPref === 'off' ? 'silent' : 'sound', false), 0);
}

/* =========================================================
   SCROLL CHOREOGRAPHY (GSAP + ScrollTrigger + Lenis)
   ========================================================= */
function setupScroll() {
  const callout = $('#callout'), phase = $('#phase'), throttle = $('#throttle'), title = $('#rwTitle');
  let lastCall = '';
  const showCall = (txt) => {
    if (txt === lastCall) return; lastCall = txt;
    callout.textContent = txt;
    if (hasGSAP) {
      if (txt) { gsap.fromTo(callout, { opacity: 0, scale: 1.6, filter: 'blur(12px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .35, ease: 'expo.out' }); gsap.to(callout, { opacity: 0, duration: .6, delay: .9 }); Sound.on && Sound.tone && Sound.ctx && Sound.tone(880, Sound.ctx.currentTime, .25, .06); }
    } else {
      callout.style.opacity = txt ? 1 : 0;
    }
  };
  // the scroll is the throttle; the aircraft (RW.fp) catches up at its own pace in the renderer
  const applyRunway = (p) => {
    RW.target = p;
    throttle.style.transform = `scaleX(${smooth(0, .12, p)})`;
  };
  const flyTo = (p) => {
    // nose comes up just before the wheels leave (rotate), then the climb eases in
    RW.pitch = smooth(.4, .72, p) * .75 * (1 - smooth(.86, 1, p) * .8);
    RW.cloud = smooth(.55, 1, p) * 5600;
    RW.climb = Math.pow(smooth(.465, 1, p), 2) * 700;
    RW.tBank = smooth(.7, .95, p) * -.08;
    RW.fog = smooth(.8, .86, p) * (1 - smooth(.89, .95, p)) * .55;
    phase.textContent = p < .004 ? 'READY' : p < .33 ? 'ROLLING' : p < .4 ? 'V1' : p < .465 ? 'ROTATE' : p < .62 ? 'LIFTOFF' : p < .8 ? 'CLIMBING' : p < .92 ? 'IN CLOUDS' : 'AIRBORNE';
    showCall(p > .33 && p < .39 ? 'V1' : p > .40 && p < .46 ? 'ROTATE' : p > .52 && p < .6 ? 'LIFTOFF' : p > .66 && p < .74 ? 'AIRBORNE' : '');
    if (hasGSAP) {
      gsap.set(title, { y: -p * innerHeight * .5, scale: 1 - p * .25, opacity: 1 - smooth(.12, .4, p), filter: `blur(${smooth(.15, .4, p) * 8}px)` });
    } else {
      title.style.transform = `translate3d(0,${-p * innerHeight * .5}px,0) scale(${1 - p * .25})`;
      title.style.opacity = String(1 - smooth(.12, .4, p));
    }
    HUD.heroP = p; HUD.update();
    document.body.classList.toggle('alt-on', p < .995);
  };
  RW.onFlight = flyTo;
  // engine note follows the throttle while the runway is on screen
  let engT = 0;
  RW.onTick = (dt) => {
    if ((engT += dt) < .1) return; engT = 0;
    const visible = RW.fp < .999 || RW.target < .999;
    Sound.engine(visible ? lerp(.12, 1, smooth(0, .1, RW.target)) * (1 - smooth(.8, 1, RW.fp) * .7) : 0);
  };

  if (!hasGSAP) {
    $$('.route-pin, .bag-pin, .pp-pin').forEach(p => p.style.height = 'auto');
    const rw = $('.runway'), pin = $('.runway-pin');
    rw.style.height = mobile() ? '200vh' : '240vh';
    pin.style.position = 'sticky'; pin.style.top = '0';
    const onScroll = () => {
      const span = Math.max(1, rw.offsetHeight - innerHeight);
      applyRunway(clamp(-rw.getBoundingClientRect().top / span));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: .085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  // anchor links through Lenis
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); closeMenu();
    RW.skipUntil = performance.now() + 2500;
    const instant = a.hasAttribute('data-instant');
    lenis ? lenis.scrollTo(t, instant ? { immediate: true } : { duration: 1.6 }) : t.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
  }));

  /* ---- 01 runway take-off ---- */
  const rwST = ScrollTrigger.create({
    trigger: '.runway', pin: '.runway-pin', start: 'top top', end: () => `+=${mobile() ? 130 : 180}%`, scrub: true,
    onUpdate: (s) => applyRunway(s.progress)
  });
  RW.target = rwST.progress; RW.snap = true;
  // if the visitor scrolls past the runway before the aircraft has climbed out,
  // hold the page at the end of the runway section until it has (a few seconds at most)
  if (lenis) {
    let lastY = lenis.scroll;
    gsap.ticker.add(() => {
      const y = lenis.scroll, end = rwST.end;
      // only ordinary scrolling across the end is held; big jumps (End key, scrollbar, links) go through
      if (lastY <= end + 2 && y > end + 2 && y - lastY < innerHeight * .6 && RW.fp < .97 && performance.now() > RW.skipUntil) lenis.scrollTo(end, { immediate: true, force: true });
      lastY = lenis.scroll;
    });
  }

  /* ---- 04 route ---- */
  ScrollTrigger.create({ trigger: '.route', pin: '.route-pin', start: 'top top', end: () => `+=${mobile() ? 160 : 320}%`, scrub: .6, onUpdate: s => updateRoute(s.progress) });

  /* ---- 05 passport: closed → cover opens → read data page → page turns → visas stamped ---- */
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.passport', pin: '.pp-pin', start: 'top top', end: () => `+=${mobile() ? 170 : 320}%`, scrub: .8 } });
  tl.fromTo('#book', { xPercent: -25, rotateX: 40, rotateZ: -7, scale: .8 }, { xPercent: -25, rotateX: 16, rotateZ: -2, scale: .9, duration: .6 })
    .to('#ppCover', { '--a': '-180deg', duration: 1.4, ease: 'power2.inOut' })
    .to('#book', { xPercent: 0, rotateX: 6, rotateZ: 0, scale: 1, duration: 1.4, ease: 'power2.inOut' }, '<')
    .to({}, { duration: 1 })
    .to('#ppLeaf', { '--a': '-180deg', duration: 1.3, ease: 'power2.inOut' });
  ['.s1', '.s2', '.s3', '.s4', '.s5'].forEach((sel, i) => {
    tl.fromTo(sel, { scale: 2.6, opacity: 0 }, { scale: 1, opacity: .88, duration: .3, ease: 'expo.in', onComplete: () => { Sound.on && Sound.stamp(); } }, i ? '>.12' : '>.2')
      .to('#book', { y: '+=5', yoyo: true, repeat: 1, duration: .05 }, '>');
  });
  tl.to({}, { duration: .6 });

  /* ---- 06 baggage ---- */
  if ($('.baggage')) ScrollTrigger.create({ trigger: '.baggage', pin: '.bag-pin', start: 'top top', end: () => `+=${mobile() ? 160 : 320}%`, scrub: .6, onUpdate: s => updateBags(s.progress), onRefresh: s => updateBags(s.progress) });

  /* ---- identity + generic reveals ---- */
  gsap.from('.flight', { x: -60, opacity: 0, stagger: .06, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '#board', start: 'top 80%' } });

  /* ---- footer fly-by ---- */
  gsap.fromTo('.footer-plane', { x: 0, y: 0 }, { x: () => innerWidth * 1.25, y: -80, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* ---- nav highlight + PA section calls + altimeter ---- */
  ScrollTrigger.create({ trigger: '#contact', start: 'top 75%', end: 'bottom bottom',
    onToggle: s => {
      const term = $('.hud-nav a[href="#work"]'), reach = $('.hud-nav a[href="#contact"]');
      term && term.classList.toggle('on', !s.isActive);
      reach && reach.classList.toggle('on', s.isActive);
    } });
  [['departures', '#work'], ['route', '#route'], ['passport', '#passport']].forEach(([id, sel]) => {
    ScrollTrigger.create({ trigger: sel, start: 'top 55%', end: 'bottom 45%',
      onToggle: s => { if (s.isActive) PA.section(id); } });
  });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { HUD.pageP = s.progress; HUD.update(); } });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
}

/* =========================================================
   HUD instruments
   ========================================================= */
const HUD = {
  heroP: 0, pageP: 0,
  update() {
    const heroShare = .18;   // roughly how much of the page the runway occupies
    let alt, kts;
    if (this.heroP < 1 || this.pageP < heroShare) { alt = RW.climb * 3.28; kts = Math.max(0, RW.speed) * 1.94; }
    else { const q = clamp((this.pageP - heroShare) / (1 - heroShare)); const arc = Math.sin(q * Math.PI); alt = 2300 + (35000 - 2300) * Math.sqrt(arc) * (q < .5 ? 1 : 1) - (q > .5 ? 2300 * (q - .5) * 2 : 0); kts = 180 + 300 * arc; }
    $('#alt').textContent = String(Math.round(alt)).padStart(5, '0');
    $('#kts').textContent = String(Math.round(kts)).padStart(3, '0');
    $('#altTape').style.height = `${clamp(alt / 35000) * 100}%`;
  }
};

setupScroll();
boot();
})();
