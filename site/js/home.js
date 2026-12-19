/* Home: pinned canvas, scroll-linked image sequence (assembled -> exploded -> reassembled) */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const track = $('.track'), stage = $('.stage'), cv = $('#seq'), ctx = cv.getContext('2d', { alpha: false });
  const loader = $('.loader'), lnum = $('.loader .num'), lbar = $('.loader .bar b');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seq = FrameSeq({});
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---- timeline: scroll progress -> fractional frame (1 = exploded, 81 = assembled) ---- */
  const MINF = 9; // most legible exploded frame in the source sequence
  function frameAt(p) {
    if (p < .07) return 81;
    if (p < .50) return 81 - (81 - MINF) * ease((p - .07) / .43);
    if (p < .56) return MINF;
    if (p < .93) return MINF + (81 - MINF) * ease((p - .56) / .37);
    return 81;
  }
  /* camera keyframes: [p, x offset (fraction of w), y offset (fraction of h), scale mult] */
  const KF = [[0, 0, .09, .82], [.10, 0, .09, .84], [.22, .17, .03, .88], [.40, .17, .03, .88], [.47, 0, .05, .8], [.54, -.2, .05, .76], [.65, -.2, .05, .78],
              [.74, .05, .03, .9], [.86, 0, -.06, .76], [1, 0, -.10, .72]];
  function cam(p) {
    for (let i = 1; i < KF.length; i++) if (p <= KF[i][0]) {
      const a = KF[i - 1], b = KF[i], t = sm((p - a[0]) / (b[0] - a[0]));
      return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
    }
    const l = KF[KF.length - 1]; return [l[1], l[2], l[3]];
  }

  /* ---- beats ---- */
  const beats = [
    { el: $('#b0'), a: -1, b: .13 }, { el: $('#b1'), a: .15, b: .40 }, { el: $('#b2'), a: .41, b: .65 },
    { el: $('#b3'), a: .66, b: .85 }, { el: $('#b4'), a: .87, b: 2 }
  ];
  const dots = $$('.rail button');
  const stages = [[.0, 'Assembled'], [.07, 'Disassembling'], [.4, 'Exploded diagram'], [.56, 'Reassembling'], [.93, 'Locked']];

  /* ---- sizing ---- */
  let W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, cv.width, cv.height);
    dirty = true;
  }

  /* ---- render ---- */
  let target = 0, cur = 0, dirty = true, lastKey = '';
  const hudPct = $('.hud b'), hudStage = $('.hud .stg'), hudMeter = $('.hud .meter i'), cue = $('.cue');
  function drawFrame(i, alpha, cx, cy, sc) {
    const im = seq.imgs[i]; if (!im) return;
    const portrait = W < H * .9;
    const base = portrait ? (W / 1280) * 2.15 : Math.max(W / 1280, (H / 720) * .98);
    const s = base * sc, dw = 1280 * s, dh = 720 * s;
    const x = (W - dw) / 2 + cx * W, y = (H - dh) / 2 + cy * H + H * .02;
    ctx.globalAlpha = alpha;
    ctx.drawImage(im, x * dpr, y * dpr, dw * dpr, dh * dpr);
  }
  function render(p) {
    const f = frameAt(p), [cx, cy, sc] = cam(p);
    const a = seq.nearest(Math.floor(f)), b = seq.nearest(Math.ceil(f)), t = f - Math.floor(f);
    ctx.globalAlpha = 1; ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, cv.width, cv.height);
    if (a) drawFrame(a, 1, cx, cy, sc);
    if (b && b !== a && t > .02) drawFrame(b, t, cx, cy, sc);
    ctx.globalAlpha = 1;
    // HUD
    const pct = Math.round((f - MINF) / (81 - MINF) * 100);
    if (hudPct) { hudPct.textContent = String(pct).padStart(3, '0') + '%'; hudMeter.style.width = pct + '%'; }
    let st = stages[0][1]; stages.forEach(s => { if (p >= s[0]) st = s[1]; }); if (hudStage) hudStage.textContent = st;
    if (cue) cue.style.opacity = p < .02 ? 1 : 0;
  }
  function beatsUpdate(p) {
    let act = 0;
    beats.forEach((B, i) => {
      const inn = sm((p - B.a) / .05), out = sm((B.b - p) / .05), o = Math.min(inn, out);
      B.el.style.opacity = o.toFixed(3);
      B.el.style.transform = `translate3d(0,${((1 - inn) * 34 - (1 - out) * 22).toFixed(1)}px,0)`;
      B.el.classList.toggle('on', o > .6);
      if (o > .5) act = i;
    });
    dots.forEach((d, i) => d.classList.toggle('on', i === act));
  }

  function progress() {
    const r = track.getBoundingClientRect(), total = track.offsetHeight - innerHeight;
    return clamp(-r.top / total);
  }
  let raf;
  function loop() {
    target = progress();
    const k = reduce ? 1 : .09;
    const d = target - cur;
    if (Math.abs(d) > .00015 || dirty) { cur = Math.abs(d) < .00015 ? target : cur + d * k; render(cur); beatsUpdate(cur); dirty = false; }
    raf = requestAnimationFrame(loop);
  }

  dots.forEach((d, i) => d.addEventListener('click', () => {
    const mid = [.04, .27, .53, .75, .97][i], total = track.offsetHeight - innerHeight;
    scrollTo({ top: track.offsetTop + mid * total, behavior: reduce ? 'auto' : 'smooth' });
  }));
  addEventListener('resize', size);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else loop(); });

  /* ---- boot ---- */
  size();
  try { if (!ctx) throw 0; } catch (e) { document.documentElement.classList.add('nogl'); }
  let started = false, hidden = false;
  const hideLoader = () => { if (hidden) return; hidden = true; loader.classList.add('done'); document.body.style.overflow = ''; };
  document.body.style.overflow = 'hidden';
  seq.load((n, tot) => {
    const pct = Math.round(n / tot * 100); lnum.textContent = String(pct).padStart(3, '0'); lbar.style.width = pct + '%';
    if (!started && seq.ok[81] && seq.ok[1] && n >= Math.min(12, tot)) { started = true; dirty = true; loop(); setTimeout(hideLoader, 350); }
  }, () => { dirty = true; });
  setTimeout(() => { if (!started) { started = true; loop(); } hideLoader(); }, 7000); // never trap the visitor behind the loader
})();
