/* Ghaam Technologies LLP — v2 concept. Vanilla JS, no dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.add('js');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- Header & menu ---------------- */
  const header = $('.site-header');
  const menuToggle = $('.menu-toggle');
  const navigation = $('#primary-nav');
  const setMenu = (open) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
  };
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
  navigation.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') { setMenu(false); menuToggle.focus(); }
  });
  const solidHeader = () => header.classList.toggle('is-solid', scrollY > 24);
  addEventListener('scroll', solidHeader, { passive: true });
  solidHeader();

  /* ---------------- Scroll reveal ---------------- */
  let revealIO = null;
  if ('IntersectionObserver' in window) {
    const io = revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }

  /* ============================================================
     THE HUB — a scroll-driven 3D scene made with CSS 3D transforms
     ============================================================ */
  const story = $('#story');
  const stage = $('.story-stage');
  const layer = $('.hub-layer');
  const glow = $('.hub-glow');
  const cue = $('.scroll-cue');
  const chapters = $$('.chapter');
  const N = chapters.length;                       // overview + 6 services
  const ICONS = ['book', 'assess', 'code', 'phone', 'flow', 'spark'];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const rad = Math.PI / 180;
  const label = (i) => chapters[i].dataset.label || `Service ${i}`;

  /* Build hub + tiles. Every tile, and the logo at the centre, is a real button. */
  const studs = Array.from({ length: 6 }, (_, i) => `<i class="stud" style="--r:${30 + i * 60}deg;--dl:${(i * 0.5).toFixed(1)}s"></i>`).join('');
  // Ghaam logo mark (G + sun), extruded: stacked back layers + a lit front face
  const markLayer = (cls, n) => `<svg class="mk ${cls}" style="--n:${n}" viewBox="-3 -3 147 147" aria-hidden="true"><use class="mk-g" href="#g-mark"/><use class="mk-s" href="#g-sun"/></svg>`;
  const markLayers = Array.from({ length: 10 }, (_, i) => markLayer('back', 10 - i)).join('') + markLayer('front', 0);
  const slabs = Array.from({ length: 7 }, (_, i) => `<i class="slab" style="--n:${i + 1}"></i>`).join('');
  layer.removeAttribute('aria-hidden');
  layer.setAttribute('role', 'group');
  layer.setAttribute('aria-label', 'Ghaam services');
  layer.innerHTML =
    `<div class="beam" aria-hidden="true"></div><div class="floor" aria-hidden="true"></div>` +
    `<div class="hub"><i class="ring r1"></i><i class="ring r2"></i><div class="studs" aria-hidden="true">${studs}</div>` +
    `<button type="button" class="core" aria-label="Ghaam: show all services"><i class="core-glow"></i><span class="mark">${markLayers}</span></button></div>` +
    ICONS.map((ic, k) => `<button type="button" class="tile" data-k="${k}" aria-label="${label(k + 1)}" aria-pressed="false">${slabs}<i class="halo"></i><span class="face"><svg aria-hidden="true"><use href="#i-${ic}"/></svg></span><span class="tip">${label(k + 1)}</span></button>`).join('');
  const hub = $('.hub', layer);
  const studsEl = $('.studs', hub);
  const core = $('.core', hub);
  core.dataset.mark = 'graphite';                 // hub centre finish: dark-glass G, brand-orange sun
  const mark = $('.mark', hub);
  const beam = $('.beam', layer);
  const floor = $('.floor', layer);
  const tiles = $$('.tile', layer);

  // ambient dust + pointer spotlight
  const bg = $('.stage-bg');
  const spot = document.createElement('div'); spot.className = 'stage-spot'; bg.appendChild(spot);
  for (let i = 0; i < 38; i++) {
    const d = document.createElement('i'); d.className = 'dust';
    d.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;--s:${(1 + Math.random() * 2.6).toFixed(1)}px;--t:${(14 + Math.random() * 22).toFixed(0)}s;--dl:${(-Math.random() * 30).toFixed(0)}s;--o:${(0.2 + Math.random() * 0.5).toFixed(2)}`;
    bg.appendChild(d);
  }
  chapters.forEach((ch, i) => { ch.dataset.n = String(i).padStart(2, '0'); });

  /* "All services" / previous / next controls under each service's copy */
  chapters.forEach((ch, i) => {
    if (i === 0) return;
    const nav = document.createElement('div');
    nav.className = 'chapter-nav';
    const prev = i > 1 ? i - 1 : N - 1, next = i < N - 1 ? i + 1 : 1;
    nav.innerHTML =
      `<button type="button" class="cn-btn cn-all" data-go="0"><svg class="ico flip" aria-hidden="true"><use href="#i-arrow"/></svg>All services</button>` +
      `<span class="cn-step"><button type="button" class="cn-btn cn-round" data-go="${prev}" aria-label="Previous: ${label(prev)}"><svg class="ico flip" aria-hidden="true"><use href="#i-arrow"/></svg></button>` +
      `<button type="button" class="cn-btn cn-round" data-go="${next}" aria-label="Next: ${label(next)}"><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></button></span>`;
    ch.appendChild(nav);
  });

  /* Geometry (recomputed on resize). SCALE enlarges the hub 1.5x wherever the screen allows. */
  const SCALE = 1.5;
  const EXT = 1.12;                                // on-screen size of the hub+ring = EXT x D x scale
  let W = 0, H = 0, mobile = false, D = 0, T = 0, R = 0, poses = [];
  function measure() {
    W = layer.clientWidth; H = layer.clientHeight;
    mobile = W < 821 || W / H < 0.9;
    D = mobile ? Math.min(W * 0.92, H * 0.46) : Math.min(W * 0.42, H * 0.8);
    T = D * 0.27; R = D * 0.375;
    layer.style.setProperty('--D', D + 'px');
    layer.style.setProperty('--T', T + 'px');
    const E0 = D * EXT;
    poses = [];
    if (mobile) {
      // hero: bigger hub tucked under the copy (may bleed a little below the fold)
      const hero = chapters[0];
      const copyBottom = hero.offsetTop + hero.offsetHeight;
      const heroE = Math.min(E0 * 0.8 * SCALE, W * 1.02);
      const heroHy = Math.max(H * 0.31, copyBottom + 8 + heroE / 2 - H / 2);
      poses.push({ hx: 0, hy: heroHy, hs: heroE / E0, tx: 0, ty: 0, ts: 1, side: 0 });
      // services: hub and selected tile share the space above the copy
      const copyH = Math.max(...chapters.slice(1).map((c) => c.offsetHeight)) + 40;
      const topY = 70, botY = H - copyH;
      const cy = (topY + botY) / 2 - H / 2;
      const avail = Math.max(140, botY - topY);
      const hubE = Math.min(1.12 * Math.min(W * 0.44, H * 0.22) * SCALE, avail * 0.98, W * 0.8);
      const tileS = Math.min(W * 0.36, avail * 0.6);
      for (let i = 1; i < N; i++) poses.push({ hx: -W * 0.16, hy: cy, hs: hubE / E0, tx: W * 0.24, ty: cy + avail * 0.06, ts: tileS / T, side: 1 });
    } else {
      // hero: up to 1.5x, kept on screen and clear of the headline
      const heroE = Math.min(E0 * SCALE, H * 0.96, W * 0.54);
      poses.push({ hx: W / 2 - heroE / 2, hy: H * 0.01, hs: heroE / E0, tx: 0, ty: 0, ts: 1, side: 1 });
      // services: hub 1.5x, pinned to one side; the selected tile sits between hub and copy
      const hubE = Math.min(1.12 * Math.min(W * 0.27, H * 0.46) * SCALE, H * 0.9, W * 0.42);
      const tileS = Math.min(W * 0.17, H * 0.4);
      for (let i = 1; i < N; i++) {
        const s = i % 2 === 1 ? -1 : 1;                // odd services: hub left, copy right
        const hx = s * (W / 2 - hubE / 2 - W * 0.012);
        const inner = hx - s * hubE / 2;               // hub edge facing the copy
        const tx = inner - s * (W * 0.012 + tileS / 2);
        poses.push({ hx, hy: H * 0.02, hs: hubE / E0, tx, ty: 0, ts: tileS / T, side: s });
      }
    }
    chapters.forEach((ch, i) => {
      ch.classList.toggle('on-left', !mobile && (i === 0 || poses[i].side === 1));
      ch.classList.toggle('on-right', !mobile && i !== 0 && poses[i].side === -1);
    });
  }

  /* Scroll drives the story (0 = overview, 1-6 = a service). Clicks, buttons and keys scroll to a view. */
  const smoothstep = (a, b, x) => smooth(clamp((x - a) / (b - a)));
  const focusW = (c, i) => 1 - smoothstep(0.28, 0.72, Math.abs(c - i));   // weights always sum to 1
  let target = 0, cur = 0, active = 0;
  const w = chapters.map((_, i) => (i === 0 ? 1 : 0));
  let hoverK = -1;
  const hov = tiles.map(() => 0);
  const span = () => Math.max(1, story.offsetHeight - innerHeight);
  function readScroll() { target = clamp((scrollY - story.offsetTop) / span()) * (N - 1); start(); }
  function select(i, { focusCopy = false } = {}) {
    i = ((i % N) + N) % N;
    scrollTo({ top: story.offsetTop + (i / (N - 1)) * span() + 1, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    if (focusCopy) setTimeout(() => { const h = chapters[i].querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }, 900);
  }
  tiles.forEach((t, k) => {
    t.addEventListener('click', () => select(active === k + 1 ? 0 : k + 1));
    t.addEventListener('pointerenter', () => { hoverK = k; start(); });
    t.addEventListener('pointerleave', () => { if (hoverK === k) hoverK = -1; });
    t.addEventListener('focus', () => { hoverK = k; start(); });
    t.addEventListener('blur', () => { if (hoverK === k) hoverK = -1; });
  });
  core.addEventListener('click', () => select(0));
  story.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]');
    if (go) select(Number(go.dataset.go), { focusCopy: true });
  });
  // Header links and "Explore what we do" scroll to the matching service
  $$('[data-chapter]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    select(Number(a.dataset.chapter));
  }));
  // Keyboard: Esc returns to the overview, ← / → step through services
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || $('dialog[open]')) return;
    if (e.target instanceof Element && e.target.closest('input,textarea,select,[contenteditable]')) return;
    const r = story.getBoundingClientRect();
    if (r.bottom < 80 || r.top > innerHeight - 80) return;
    if (e.key === 'Escape' && active !== 0) select(0);
    else if (e.key === 'ArrowRight') select(active >= N - 1 ? 1 : active + 1);
    else if (e.key === 'ArrowLeft') select(active <= 1 ? N - 1 : active - 1);
  });

  /* Pointer parallax */
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  addEventListener('pointermove', (e) => {
    stage.style.setProperty('--mx', e.clientX + 'px');
    stage.style.setProperty('--my', (e.clientY - stage.getBoundingClientRect().top) + 'px');
    tmx = (e.clientX / innerWidth - 0.5) * 2;
    tmy = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function render(t) {
    const f = w;
    let hx = 0, hy = 0, hs = 0, cEff = 0;
    for (let i = 0; i < N; i++) { hx += f[i] * poses[i].hx; hy += f[i] * poses[i].hy; hs += f[i] * poses[i].hs; cEff += f[i] * i; }
    const ringRot = (-cEff * 4 + Math.sin(t * 0.0003) * 3) * rad;
    const bob = Math.sin(t * 0.0011) * 4 * hs;
    const hubX = hx, hubY = hy + bob;

    hub.style.transform =
      `translate3d(${hubX}px,${hubY}px,0) rotateX(${(-my * 6).toFixed(2)}deg) rotateY(${(mx * 8).toFixed(2)}deg) scale(${hs})`;
    studsEl.style.transform = `rotate(${(ringRot / rad).toFixed(2)}deg)`;
    mark.style.transform = `rotateY(${(Math.sin(t * 0.0007) * 18).toFixed(2)}deg) rotateX(${(Math.cos(t * 0.0005) * 6).toFixed(2)}deg)`;
    glow.style.transform = `translate3d(${hubX}px,${hubY}px,0) scale(${(hs * 1.15 + 0.15).toFixed(3)})`;
    glow.style.opacity = (0.55 + 0.45 * f[0]).toFixed(2);

    let domF = 0, domX = 0, domY = 0, domS = 1;
    tiles.forEach((tile, k) => {
      const fe = smooth(clamp(f[k + 1]));
      const hv = hov[k] * (1 - fe);                 // hover lift only while in the ring
      const a = (-120 + 60 * k) * rad + ringRot;
      const lx = Math.cos(a) * R, ly = Math.sin(a) * R;
      const ringX = hubX + lx * hs * (1 + hv * 0.06), ringY = hubY + ly * hs * (1 + hv * 0.06) + Math.sin(t * 0.0013 + k * 1.7) * 3 * hs;
      const p = poses[k + 1];
      const featSide = p.side || 1;
      const rRy = (lx / R) * 15 * (1 - hv) + mx * 7, rRx = -(ly / R) * 15 * (1 - hv) - my * 7;
      const fRy = -featSide * 14 + Math.sin(t * 0.0009 + k) * 7 + mx * 10;
      const fRx = 7 + Math.cos(t * 0.0008 + k) * 4 - my * 8;
      const arc = Math.sin(Math.PI * fe);
      const x = lerp(ringX, p.tx, fe);
      const y = lerp(ringY, p.ty + Math.sin(t * 0.0012) * 6, fe);
      const z = arc * 240 + fe * 60 + hv * 70;
      const ry = lerp(rRy, fRy, fe);
      const rx = lerp(rRx, fRx, fe);
      const rz = arc * (k % 2 ? -22 : 22) + fe * -3;
      const s = lerp(hs, p.ts, fe) * (1 + hv * 0.12);
      tile.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      if (fe > domF) { domF = fe; domX = x; domY = y; domS = s; }
      tile.style.setProperty('--g', Math.max(fe, hv * 0.55).toFixed(3));
      tile.style.setProperty('--hv', hv.toFixed(3));
      tile.classList.toggle('is-feat', fe > 0.5);
      tile.style.zIndex = fe > 0.5 ? 3 : hv > 0.1 ? 2 : 1;
    });

    // light beam from the hub to the featured tile, and its floor shadow
    const bx = domX - hubX, by = domY - hubY;
    beam.style.width = Math.max(0, Math.hypot(bx, by) - T * domS * 0.45) + 'px';
    beam.style.transform = `translate3d(${hubX}px,${hubY}px,-40px) rotate(${Math.atan2(by, bx)}rad)`;
    beam.style.opacity = (domF * 0.85).toFixed(2);
    floor.style.width = T * domS * 0.95 + 'px';
    floor.style.transform = `translate3d(${domX}px,${domY + T * domS * 0.62}px,-60px) translate(-50%,-50%)`;
    floor.style.opacity = (domF * 0.9).toFixed(2);

    chapters.forEach((ch, i) => {
      const op = clamp((f[i] - 0.3) / 0.7);
      const dir = cur > i ? -1 : 1;                 // scrolling down: outgoing drifts up, incoming rises
      ch.style.opacity = op.toFixed(3);
      ch.style.translate = `0 ${((1 - op) * 36 * dir).toFixed(1)}px`;
      const live = i === active && f[i] > 0.5;
      ch.classList.toggle('is-live', live);
      if (live) ch.removeAttribute('inert'); else ch.setAttribute('inert', '');
    });
    cue.style.opacity = clamp((f[0] - 0.6) / 0.4).toFixed(2);
    stage.classList.toggle('has-active', active !== 0);
  }

  /* Animation loop (runs only while the hub is on screen) */
  let visible = true, raf = 0, last = 0;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    const still = reduceMotion.matches;
    cur = still ? target : cur + (target - cur) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - cur) < 0.0004) cur = target;
    for (let i = 0; i < N; i++) w[i] = focusW(cur, i);
    const now = Math.round(cur);
    if (now !== active) { active = now; tiles.forEach((tl, k) => tl.setAttribute('aria-pressed', String(k + 1 === active))); }
    const hk = still ? 1 : 1 - Math.exp(-dt * 10);
    hov.forEach((h, j) => { hov[j] += ((j === hoverK ? 1 : 0) - h) * hk; });
    mx += (tmx - mx) * (1 - Math.exp(-dt * 4));
    my += (tmy - my) * (1 - Math.exp(-dt * 4));
    render(still ? 0 : t);
    raf = visible && !still ? requestAnimationFrame(frame) : 0;
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  // Snap the hub straight back to its default overview (no replay of every service on the way)
  function resetHub() {
    target = 0; cur = 0; hoverK = -1;
    for (let i = 0; i < N; i++) w[i] = i === 0 ? 1 : 0;
    hov.fill(0);
    active = 0;
    tiles.forEach((tl) => tl.setAttribute('aria-pressed', 'false'));
    visible = true; start();
  }

  root.classList.add('anim');
  measure();
  readScroll(); cur = target;
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('resize', () => { measure(); readScroll(); });
  new IntersectionObserver((en) => {
    visible = en[0].isIntersecting;
    if (visible) start();
  }).observe(story);
  reduceMotion.addEventListener('change', start);

  /* ============================================================
     PREVIEW: practice set
     ============================================================ */
  const QUIZ = [
    { q: 'Which of these is a prime number?', o: ['21', '27', '29', '33'], a: 2, e: '29 can only be divided evenly by 1 and by itself.' },
    { q: 'Which gas do plants take in for photosynthesis?', o: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], a: 1, e: 'Plants use carbon dioxide, water and light to make food.' },
    { q: 'What is 15% of 200?', o: ['15', '20', '30', '45'], a: 2, e: '10% of 200 is 20 and 5% is 10, so 15% is 30.' },
  ];
  const qText = $('#q-text'), qOpts = $('#q-options'), qExplain = $('#q-explain'), qNext = $('#q-next');
  const qCount = $('#q-count'), qScore = $('#q-score'), qBar = $('#q-bar');
  let qi = 0, score = 0;
  function showQuestion() {
    const item = QUIZ[qi];
    qCount.textContent = `Question ${qi + 1} of ${QUIZ.length}`;
    qScore.textContent = `Score ${score}`;
    qBar.style.width = `${(qi / QUIZ.length) * 100}%`;
    qText.textContent = item.q;
    qExplain.textContent = '';
    qNext.hidden = true;
    qOpts.replaceChildren(...item.o.map((label, idx) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'q-opt'; b.textContent = label;
      b.addEventListener('click', () => answer(idx));
      return b;
    }));
  }
  function answer(idx) {
    const item = QUIZ[qi];
    const buttons = $$('.q-opt', qOpts);
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === item.a) b.classList.add('right');
      else if (i === idx) b.classList.add('wrong');
    });
    if (idx === item.a) score++;
    qScore.textContent = `Score ${score}`;
    qExplain.textContent = (idx === item.a ? 'Correct. ' : 'Not quite. ') + item.e;
    qBar.style.width = `${((qi + 1) / QUIZ.length) * 100}%`;
    qNext.textContent = qi === QUIZ.length - 1 ? 'See result' : 'Next question';
    qNext.hidden = false;
  }
  qNext.addEventListener('click', () => {
    if (qNext.dataset.done === '1') { qi = 0; score = 0; qNext.dataset.done = ''; showQuestion(); return; }
    if (qi === QUIZ.length - 1) {
      qText.textContent = `Set complete: ${score} out of ${QUIZ.length}.`;
      qOpts.replaceChildren();
      qExplain.textContent = score === QUIZ.length ? 'Every answer correct. Well done.' : 'A good start. Try the set again to improve your score.';
      qNext.textContent = 'Try again'; qNext.dataset.done = '1';
    } else { qi++; showQuestion(); }
  });
  showQuestion();

  /* ============================================================
     PREVIEW: ask & summarise (scripted, no model involved)
     ============================================================ */
  const ASK = [
    { steps: ['Reading 3 pages of notes', 'Finding decisions and actions'],
      html: '<strong>Summary</strong><ul><li>The pilot is planned to start next month.</li><li>Priya will share the draft schedule by Friday.</li><li>Two open questions remain on budget.</li></ul>',
      src: ['Notes · page 1', 'Notes · page 3'] },
    { steps: ['Searching the staff handbook', 'Ranking the closest matches'],
      html: '<strong>Answer</strong><p>The refund policy is in <em>Section 4</em> of the handbook. Refunds are reviewed within five working days.</p>',
      src: ['Handbook · Section 4', 'FAQ · Payments'] },
  ];
  const askOut = $('#ask-out');
  let askTimer = [];
  $$('#ask-chips .chip-btn').forEach((btn) => btn.addEventListener('click', () => {
    askTimer.forEach(clearTimeout); askTimer = [];
    $$('#ask-chips .chip-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const item = ASK[Number(btn.dataset.ask)];
    askOut.replaceChildren();
    item.steps.forEach((label, i) => {
      askTimer.push(setTimeout(() => {
        const prev = $('.ask-step:last-child', askOut);
        if (prev) prev.classList.add('done');
        const d = document.createElement('div');
        d.className = 'ask-step'; d.textContent = label;
        askOut.appendChild(d);
      }, i * 750));
    });
    askTimer.push(setTimeout(() => {
      $$('.ask-step', askOut).forEach((s) => s.classList.add('done'));
      const ans = document.createElement('div');
      ans.className = 'ask-answer';
      ans.innerHTML = item.html;                      // trusted, static sample content
      item.src.forEach((s) => { const c = document.createElement('span'); c.className = 'src'; c.textContent = s; ans.appendChild(c); });
      askOut.appendChild(ans);
    }, item.steps.length * 750 + 300));
  }));

  const dialog = $('#brief-dialog');
  /* ============================================================
     LOGO / BACK TO TOP: return the hub and the whole page to their default state
     ============================================================ */
  function resetSite() {
    if (dialog.open) dialog.close();
    setMenu(false);
    // jump (not smooth-scroll) to the top, so the story does not replay backwards
    root.style.scrollBehavior = 'auto';
    scrollTo({ top: 0, left: 0, behavior: 'instant' });
    requestAnimationFrame(() => { root.style.scrollBehavior = ''; });
    resetHub();
    // previews back to their first state
    qi = 0; score = 0; qNext.dataset.done = ''; showQuestion();
    askTimer.forEach(clearTimeout); askTimer = [];
    $$('#ask-chips .chip-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    askOut.innerHTML = '<p class="ask-empty">The answer appears here, with the sources it came from.</p>';
    // section fade-ins play again on the way down
    if (revealIO) $$('.reveal').forEach((el) => { el.classList.remove('in'); revealIO.observe(el); });
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (!reduceMotion.matches) stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    $('.brand').focus({ preventScroll: true });
  }
  $$('a[href="#top"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); resetSite(); }));

  /* ============================================================
     ENQUIRY DIALOG: sends the enquiry to contact.php (emailed to Ghaam); the brief can still be downloaded
     ============================================================ */
  const briefForm = $('#brief-form');
  const topic = $('#topic');
  const goals = $('#goals');
  const briefStatus = $('#brief-status');
  const sendBtn = $('#send-brief');
  function say(text, state) { briefStatus.textContent = text; briefStatus.dataset.state = state || ''; }
  $$('[data-open-brief]').forEach((el) => el.addEventListener('click', (e) => {
    e.preventDefault();
    const owner = el.closest('[data-topic]');
    topic.value = owner ? owner.dataset.topic : 'General enquiry';
    say('');
    dialog.showModal();
  }));
  goals.addEventListener('input', () => goals.setCustomValidity(''));
  function getBrief() {
    goals.setCustomValidity(goals.value.trim() ? '' : 'Please enter your goal or requirement.');
    if (!briefForm.reportValidity()) return '';
    const data = new FormData(briefForm);
    const name = data.get('sender').trim();
    return ['Enquiry for Ghaam Technologies LLP', '', `Interest: ${data.get('topic')}`,
      ...(name ? [`From: ${name}`] : []), `Email: ${data.get('email').trim()}`, '', data.get('goals').trim(), ''].join('\n');
  }
  const SEND_ERRORS = {
    email: 'That email address doesn’t look right. Please check it.',
    goals: 'Please describe your goal in 2,500 characters or fewer.',
    sender: 'Please shorten the name or organisation.',
    rate: 'Too many enquiries from this device just now. Please try again later.',
  };
  briefForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!getBrief()) return;
    sendBtn.disabled = true;
    say('Sending…');
    try {
      const res = await fetch('contact.php', { method: 'POST', body: new FormData(briefForm), headers: { Accept: 'application/json' } });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        say('Thank you. Your enquiry has been sent and we’ll reply by email.', 'ok');
        briefForm.reset();
        topic.value = 'General enquiry';
      } else {
        say(SEND_ERRORS[out.error] || 'We couldn’t send your enquiry just now. Please download the brief instead and try again later.', 'error');
      }
    } catch {
      say('We couldn’t reach the server. Please check your connection, or download the brief instead.', 'error');
    } finally {
      sendBtn.disabled = false;
    }
  });
  $('#download-brief').addEventListener('click', () => {
    const brief = getBrief();
    if (!brief) return;
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'Ghaam-enquiry.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('Brief downloaded.');
  });
})();
