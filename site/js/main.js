/* Shared behaviour: nav, reveal-on-scroll, counters, card spotlight, parallax */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* NAV */
  const nav = $('.nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('.burger');
  if (burger) {
    burger.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
    });
    $$('.links a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
  }

  /* REVEAL */
  const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* COUNTERS */
  const cio = new IntersectionObserver((es) => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now(), dur = 1700;
    const tick = (t) => { const k = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - k, 4)); el.textContent = v.toFixed(dec); if (k < 1) requestAnimationFrame(tick); };
    reduce ? (el.textContent = to.toFixed(dec)) : requestAnimationFrame(tick);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* BARS */
  const bio = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.style.width = e.target.dataset.w + '%'; bio.unobserve(e.target); } }), { threshold: .4 });
  $$('.tr i[data-w]').forEach(el => bio.observe(el));

  /* CARD SPOTLIGHT */
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest && e.target.closest('.card'); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* 3D TILT on [data-tilt] */
  if (!reduce) $$('[data-tilt]').forEach(el => {
    const max = parseFloat(el.dataset.tilt) || 8;
    el.style.transformStyle = 'preserve-3d';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(1000px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transition = 'transform .9s cubic-bezier(.22,.7,.1,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 900); });
  });

  /* Image parallax */
  const par = $$('.parallax-frame img');
  if (par.length && !reduce) {
    const upd = () => par.forEach(im => { const r = im.parentElement.getBoundingClientRect(); const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; const ty = Math.max(-34, Math.min(34, -k * 40)); im.style.transform = `translate3d(0,${ty.toFixed(1)}px,0) scale(1.04)`; });
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* Word-by-word statement */
  $$('.big-statement[data-words]').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
    const ws = $$('span', el);
    const upd = () => { const r = el.getBoundingClientRect(); const k = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (innerHeight * .6 + r.height))); const n = Math.floor(k * (ws.length + 1)); ws.forEach((w, i) => w.classList.toggle('lit', i < n)); };
    addEventListener('scroll', upd, { passive: true }); upd();
  });

  /* Toast */
  window.toast = (msg) => { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2600); };

  /* Shared frame-sequence helper (also used by engine page) */
  window.FrameSeq = function (opts) {
    const N = 81, path = opts.path || 'assets/frames/f', imgs = new Array(N + 1), ok = new Array(N + 1).fill(false);
    const lowEnd = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || reduce || (navigator.connection && navigator.connection.saveData);
    const step = lowEnd ? 3 : 1;
    // priority order: anchors first, then bisect, then the rest
    const order = []; const seen = new Set();
    const add = (i) => { i = Math.max(1, Math.min(N, i)); if (!seen.has(i) && ((i - 1) % step === 0 || i === N)) { seen.add(i); order.push(i); } };
    [81, 1, 41, 21, 61, 11, 31, 51, 71, 6, 16, 26, 36, 46, 56, 66, 76].forEach(add);
    for (let i = 1; i <= N; i++) add(i);
    let loaded = 0; const total = order.length;
    const api = {
      N, total, get loaded() { return loaded; }, imgs, ok, lowEnd,
      load(cb, done) {
        let idx = 0, active = 0; const max = 6;
        const next = () => {
          while (active < max && idx < order.length) {
            const i = order[idx++]; active++;
            const im = new Image(); im.decoding = 'async';
            im.onload = im.onerror = () => { if (im.naturalWidth) { imgs[i] = im; ok[i] = true; } loaded++; active--; cb && cb(loaded, total, i); if (loaded === total) done && done(); else next(); };
            im.src = `${path}${String(i).padStart(3, '0')}.webp`;
          }
        };
        next();
      },
      nearest(f) { // closest loaded frame index to float f
        const r = Math.round(f); if (ok[r]) return r;
        for (let d = 1; d < N; d++) { if (r - d >= 1 && ok[r - d]) return r - d; if (r + d <= N && ok[r + d]) return r + d; }
        return 0;
      }
    };
    return api;
  };
})();
