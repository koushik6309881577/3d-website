/* Parametric motorcycle illustrator — stylised side-view line art.
   bikeParts(opts) -> {defs, wheels, frame, engine, body}
   bikeSVG(opts)   -> full <svg> string                                        */
(function (global) {
  'use strict';
  let uid = 0;
  const G = 360; // ground line (viewBox 0 0 800 420)

  const hex = (h) => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const f = (n) => Math.round(n * 10) / 10;

  const DEF = {
    W: 300, R: 80, Rf: 0, Rr: 0, rake: 27, fork: 0,
    tank: 'teardrop', tankS: 1, seatDrop: 0, cafe: false, bar: 'upright',
    eng: 1, twin: false, color: '#17171a', accent: '#b08d57', trim: '#9a9ea6',
    lamp: 24, screen: false, cruiser: false, adv: false, cast: false, stripe: true
  };

  function wheel(cx, cy, R, o, id) {
    let s = '';
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#0a0a0b" stroke-width="16"/>`;
    // tread blocks
    s += `<circle cx="${cx}" cy="${cy}" r="${R + 4}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="7" stroke-dasharray="${o.adv ? '5 4' : '2 4'}" opacity=".55"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R + 8.4}" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R - 9}" fill="none" stroke="${o.trim}" stroke-width="3"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R - 13}" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1"/>`;
    if (o.cast) {
      for (let i = 0; i < 5; i++) {
        const a = i * 72 * Math.PI / 180, b = a + .5;
        s += `<path d="M${f(cx + 9 * Math.cos(a))} ${f(cy + 9 * Math.sin(a))} L${f(cx + (R - 14) * Math.cos(a - .12))} ${f(cy + (R - 14) * Math.sin(a - .12))} L${f(cx + (R - 14) * Math.cos(a + .12))} ${f(cy + (R - 14) * Math.sin(a + .12))} Z" fill="#1d1d21" stroke="${o.trim}" stroke-width=".8" opacity=".95"/>`;
      }
    } else {
      const n = 18;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, d = i % 2 ? .22 : -.22;
        s += `<line x1="${f(cx + 11 * Math.cos(a + d))}" y1="${f(cy + 11 * Math.sin(a + d))}" x2="${f(cx + (R - 12) * Math.cos(a))}" y2="${f(cy + (R - 12) * Math.sin(a))}" stroke="${o.trim}" stroke-width=".75" opacity=".8"/>`;
        s += `<line x1="${f(cx + 11 * Math.cos(a - d))}" y1="${f(cy + 11 * Math.sin(a - d))}" x2="${f(cx + (R - 12) * Math.cos(a))}" y2="${f(cy + (R - 12) * Math.sin(a))}" stroke="${o.trim}" stroke-width=".75" opacity=".55"/>`;
      }
    }
    // disc
    s += `<circle cx="${cx}" cy="${cy}" r="${f(R * .5)}" fill="rgba(10,10,12,.75)" stroke="${o.accent}" stroke-width="1.4"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${f(R * .5)}" fill="none" stroke="${o.accent}" stroke-width="5" stroke-dasharray="1.2 5.4" opacity=".4"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="11" fill="#202024" stroke="${o.trim}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="4" fill="${o.accent}"/>`;
    return s;
  }

  function bikeParts(opts) {
    const o = Object.assign({}, DEF, opts || {});
    const u = 'u' + (++uid);
    const Rf = o.Rf || o.R, Rr = o.Rr || o.R;
    const cyF = G - Rf, cyR = G - Rr, cy = (cyF + cyR) / 2;
    const rx = 168, fx = rx + o.W;
    const th = o.rake * Math.PI / 180, L = o.fork || Rf * 2.05;
    const hx = fx - L * Math.sin(th), hy = cyF - L * Math.cos(th) + 8;
    const ex = (rx + fx) / 2 - 2 + (o.cruiser ? 14 : 0), ey = cy - 6;
    const sY = hy + 24 + o.seatDrop;
    const tS = o.tankS;
    const body = o.color, bodyHi = mix(o.color, '#ffffff', .22), bodyLo = mix(o.color, '#000000', .55);

    const defs = `
<linearGradient id="${u}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bodyHi}"/><stop offset=".35" stop-color="${body}"/><stop offset="1" stop-color="${bodyLo}"/></linearGradient>
<linearGradient id="${u}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4c52"/><stop offset=".5" stop-color="#1b1c1f"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
<linearGradient id="${u}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b3d43"/><stop offset=".6" stop-color="#16171a"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient>
<radialGradient id="${u}l" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#fff8dc"/><stop offset=".45" stop-color="#d9c188"/><stop offset="1" stop-color="#3a2f18"/></radialGradient>
<linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(255,235,180,.22)"/><stop offset="1" stop-color="rgba(255,235,180,0)"/></linearGradient>
<radialGradient id="${u}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;

    /* ---------- WHEELS ---------- */
    let wheels = `<ellipse cx="${f((rx + fx) / 2)}" cy="${G + 4}" rx="${f(o.W / 2 + Math.max(Rf, Rr) * 1.35)}" ry="12" fill="url(#${u}s)"/>`;
    wheels += wheel(rx, cyR, Rr, o) + wheel(fx, cyF, Rf, o);

    /* ---------- FRAME / SUSPENSION ---------- */
    const tube = (d, w = 6) => `<path d="${d}" fill="none" stroke="#141417" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${o.trim}" stroke-width="1" opacity=".38" stroke-linecap="round" transform="translate(0 -1.2)"/>`;
    let frame = '';
    // swingarm + shock
    const piv = [ex + 86, ey + 44];
    frame += tube(`M${f(piv[0])} ${f(piv[1])} L${rx} ${f(cyR)}`, 7);
    const shT = [rx + 34, sY + 14], shB = [rx + 4, cyR - 6];
    frame += `<line x1="${shT[0]}" y1="${f(shT[1])}" x2="${shB[0]}" y2="${f(shB[1])}" stroke="${o.trim}" stroke-width="3" stroke-linecap="round"/>`;
    frame += `<line x1="${f(shT[0] * .88 + shB[0] * .12)}" y1="${f(shT[1] * .88 + shB[1] * .12 + 2)}" x2="${f(shT[0] * .12 + shB[0] * .88)}" y2="${f(shT[1] * .12 + shB[1] * .88 - 2)}" stroke="${o.accent}" stroke-width="8" stroke-dasharray="3.2 2.6" opacity=".92"/>`;
    // tubes
    frame += tube(`M${f(hx - 4)} ${f(hy + 8)} L${f(ex - 34)} ${f(ey + 30)} Q${f(ex - 30)} ${f(ey + 56)} ${f(ex + 10)} ${f(ey + 58)} L${f(piv[0])} ${f(piv[1])}`, 6);
    frame += tube(`M${f(hx - 24)} ${f(hy + 36)} L${f(hx - 150 * tS + 20)} ${f(sY + 18)} L${f(rx + 10)} ${f(sY + 22)} L${f(rx + 4)} ${f(cyR - 4)}`, 5);
    frame += tube(`M${f(hx - 140 * tS + 30)} ${f(sY + 22)} L${f(ex + 60)} ${f(ey + 30)}`, 5);
    // fork
    const A = [fx, cyF], H = [hx, hy], M = [A[0] + (H[0] - A[0]) * .44, A[1] + (H[1] - A[1]) * .44];
    frame += `<line x1="${A[0]}" y1="${f(A[1])}" x2="${f(M[0])}" y2="${f(M[1])}" stroke="#2a2b30" stroke-width="10" stroke-linecap="round"/><line x1="${A[0] + 2}" y1="${f(A[1] - 2)}" x2="${f(M[0] + 2)}" y2="${f(M[1] - 2)}" stroke="${o.trim}" stroke-width="1" opacity=".45"/>`;
    frame += `<line x1="${f(M[0])}" y1="${f(M[1])}" x2="${f(H[0])}" y2="${f(H[1])}" stroke="${o.trim}" stroke-width="5.5" stroke-linecap="round"/>`;
    frame += `<line x1="${f(H[0] - 3)}" y1="${f(H[1] + 6)}" x2="${f(H[0] + 7)}" y2="${f(H[1] + 6)}" stroke="#222" stroke-width="7" stroke-linecap="round"/>`;
    // bars
    const bw = o.bar;
    let bd, gx, gy;
    if (bw === 'clip') { bd = `M${f(hx + 2)} ${f(hy + 2)} L${f(hx - 6)} ${f(hy - 16)} L${f(hx - 34)} ${f(hy - 20)}`; gx = hx - 34; gy = hy - 20; }
    else if (bw === 'wide') { bd = `M${f(hx + 3)} ${f(hy - 4)} L${f(hx - 4)} ${f(hy - 26)} Q${f(hx - 14)} ${f(hy - 44)} ${f(hx - 46)} ${f(hy - 40)} L${f(hx - 76)} ${f(hy - 30)}`; gx = hx - 76; gy = hy - 30; }
    else if (bw === 'adv') { bd = `M${f(hx + 3)} ${f(hy - 4)} L${f(hx - 2)} ${f(hy - 34)} Q${f(hx - 8)} ${f(hy - 50)} ${f(hx - 34)} ${f(hy - 50)} L${f(hx - 58)} ${f(hy - 44)}`; gx = hx - 58; gy = hy - 44; }
    else { bd = `M${f(hx + 3)} ${f(hy - 4)} L${f(hx - 2)} ${f(hy - 28)} Q${f(hx - 8)} ${f(hy - 42)} ${f(hx - 28)} ${f(hy - 42)} L${f(hx - 50)} ${f(hy - 38)}`; gx = hx - 50; gy = hy - 38; }
    frame += `<path d="${bd}" fill="none" stroke="${o.trim}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    frame += `<line x1="${f(gx)}" y1="${f(gy)}" x2="${f(gx - 16)}" y2="${f(gy + 2.5)}" stroke="#0a0a0a" stroke-width="9" stroke-linecap="round"/>`;
    frame += `<line x1="${f(gx + 8)}" y1="${f(gy - 2)}" x2="${f(gx + 2)}" y2="${f(gy - 20)}" stroke="${o.trim}" stroke-width="1.6"/><ellipse cx="${f(gx + 1)}" cy="${f(gy - 26)}" rx="8" ry="6" fill="#111" stroke="${o.trim}" stroke-width="1.5" transform="rotate(-20 ${f(gx + 1)} ${f(gy - 26)})"/>`;
    // foot peg
    frame += `<line x1="${f(ex + (o.cruiser ? -70 : 56))}" y1="${f(ey + 64)}" x2="${f(ex + (o.cruiser ? -88 : 74))}" y2="${f(ey + 64)}" stroke="${o.trim}" stroke-width="5" stroke-linecap="round"/>`;
    // chain
    frame += `<line x1="${rx - 8}" y1="${f(cyR + 14)}" x2="${f(piv[0] - 6)}" y2="${f(piv[1] + 14)}" stroke="rgba(255,255,255,.35)" stroke-width="1.3" stroke-dasharray="2 2"/>`;

    /* ---------- ENGINE & EXHAUST ---------- */
    const e = o.eng;
    let engine = '';
    // gearbox + crankcase
    engine += `<rect x="${f(ex + 18)}" y="${f(ey - 6)}" width="${f(78 * e)}" height="${f(52 * e)}" rx="14" fill="url(#${u}e)" stroke="${o.trim}" stroke-width="1" stroke-opacity=".5"/>`;
    engine += `<circle cx="${f(ex + 6)}" cy="${f(ey + 20)}" r="${f(40 * e)}" fill="url(#${u}e)" stroke="${o.trim}" stroke-width="1.2" stroke-opacity=".6"/>`;
    engine += `<circle cx="${f(ex + 6)}" cy="${f(ey + 20)}" r="${f(25 * e)}" fill="none" stroke="${o.accent}" stroke-width="1.3" opacity=".85"/><circle cx="${f(ex + 6)}" cy="${f(ey + 20)}" r="${f(9 * e)}" fill="#0c0c0e" stroke="${o.trim}" stroke-width="1"/>`;
    engine += `<circle cx="${f(ex + 56 * e)}" cy="${f(ey + 24)}" r="${f(13 * e)}" fill="#111114" stroke="${o.trim}" stroke-width="1" opacity=".9"/>`;
    // cylinders
    const cyl = (dx, dy, op) => {
      const cw = 46 * e, ch = 78 * e, x = ex - 22 + dx, top = ey - ch + 14 + dy;
      let c = `<g transform="rotate(${o.twin ? -6 : -9} ${f(ex + 6)} ${f(ey + 20)})" opacity="${op}">`;
      c += `<rect x="${f(x)}" y="${f(top)}" width="${f(cw)}" height="${f(ch)}" rx="5" fill="url(#${u}e)" stroke="${o.trim}" stroke-width="1" stroke-opacity=".55"/>`;
      for (let i = 0; i < 8; i++) { const y = top + 10 + i * (ch - 22) / 7; c += `<line x1="${f(x - 3)}" y1="${f(y)}" x2="${f(x + cw + 3)}" y2="${f(y)}" stroke="${o.trim}" stroke-width="2.2" stroke-linecap="round" opacity="${.55 - i * .03}"/>`; }
      c += `<rect x="${f(x - 3)}" y="${f(top - 9)}" width="${f(cw + 6)}" height="14" rx="4" fill="#1d1e22" stroke="${o.accent}" stroke-width="1.3"/>`;
      c += `</g>`; return c;
    };
    if (o.twin) engine += cyl(16, 4, .6) + cyl(0, 0, 1); else engine += cyl(0, 0, 1);
    // exhaust
    const exh = `M${f(ex - 6)} ${f(ey - 34 * e)} C${f(ex - 40)} ${f(ey - 24)} ${f(ex - 48)} ${f(ey + 44)} ${f(ex - 4)} ${f(ey + 70)} L${f(ex + 24)} ${f(ey + 72)}`;
    engine += `<path d="${exh}" fill="none" stroke="#0c0c0e" stroke-width="12" stroke-linecap="round"/><path d="${exh}" fill="none" stroke="${o.trim}" stroke-width="1.2" opacity=".45" transform="translate(0 -3)"/>`;
    const m0 = [ex + 20, ey + 71], m1 = [rx - 28, ey + (o.cruiser ? 62 : 54)];
    engine += `<line x1="${f(m0[0])}" y1="${f(m0[1])}" x2="${f(m1[0])}" y2="${f(m1[1])}" stroke="url(#${u}m)" stroke-width="${o.twin ? 22 : 20}" stroke-linecap="round"/>`;
    engine += `<line x1="${f(m0[0])}" y1="${f(m0[1] - 6)}" x2="${f(m1[0])}" y2="${f(m1[1] - 6)}" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`;
    engine += `<circle cx="${f(ex + 120)}" cy="${f(ey + 71)}" r="0" />`;
    engine += `<rect x="${f((m0[0] + m1[0]) / 2 - 3)}" y="${f(ey + 55)}" width="6" height="30" rx="1" fill="${o.accent}" opacity=".9" transform="rotate(-4 ${f((m0[0] + m1[0]) / 2)} ${f(ey + 66)})"/>`;

    /* ---------- BODYWORK ---------- */
    const rr = 7; let bodyG = '';
    const fa = (cx, cyy, R, p1, p2, w, col, extra = '') => {
      const r = R + 10, a1 = p1 * Math.PI / 180, a2 = p2 * Math.PI / 180;
      return `<path d="M${f(cx + r * Math.cos(a1))} ${f(cyy + r * Math.sin(a1))} A${r} ${r} 0 0 1 ${f(cx + r * Math.cos(a2))} ${f(cyy + r * Math.sin(a2))}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
    };
    bodyG += fa(rx, cyR, Rr, -178, o.cafe ? -50 : -62, rr, `url(#${u}t)`);
    bodyG += fa(fx, cyF, Rf, -168, o.adv ? -62 : -26, rr, `url(#${u}t)`);
    // tank
    let tp;
    if (o.tank === 'long') tp = 'M-10 8 C-20 -14 -70 -24 -112 -16 C-150 -10 -178 6 -180 24 C-178 52 -130 62 -80 60 C-40 58 -14 48 -10 8 Z';
    else if (o.tank === 'cafe') tp = 'M-8 10 C-16 -16 -60 -26 -100 -22 C-140 -18 -168 -4 -176 16 C-166 28 -140 40 -90 52 C-50 58 -16 48 -8 10 Z';
    else if (o.tank === 'adv') tp = 'M-6 6 C-16 -18 -56 -26 -98 -20 C-134 -14 -150 -2 -150 24 C-150 58 -112 70 -70 68 C-30 66 -8 52 -6 6 Z';
    else if (o.tank === 'cruise') tp = 'M-10 4 C-24 -20 -80 -26 -126 -16 C-166 -8 -194 8 -194 24 C-190 54 -140 66 -84 62 C-40 60 -12 48 -10 4 Z';
    else tp = 'M-10 6 C-20 -14 -60 -22 -95 -14 C-125 -8 -150 8 -150 24 C-148 52 -110 60 -70 58 C-40 56 -14 46 -10 6 Z';
    bodyG += `<g transform="translate(${f(hx)} ${f(hy)}) scale(${tS} ${tS})"><path d="${tp}" fill="url(#${u}t)" stroke="rgba(255,255,255,.28)" stroke-width="1.1"/>`;
    bodyG += `<path d="${tp}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="5" transform="translate(0 -1)" stroke-dasharray="0 0" opacity="0"/>`;
    if (o.stripe) bodyG += `<path d="M-30 -6 C-60 -12 -96 -8 -126 4" fill="none" stroke="${o.accent}" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`;
    bodyG += `<ellipse cx="-62" cy="-14" rx="26" ry="3" fill="rgba(255,255,255,.2)"/>`;
    bodyG += `<circle cx="-76" cy="22" r="10" fill="none" stroke="${o.accent}" stroke-width="1.4" opacity=".85"/><circle cx="-76" cy="22" r="2.5" fill="${o.accent}"/></g>`;
    // seat
    const ssx = hx - 146 * tS + 6, sex = rx - 22, sTop = sY, tail = o.cafe ? -14 : -4;
    bodyG += `<path d="M${f(ssx)} ${f(sTop - 2)} Q${f((ssx + sex) / 2)} ${f(sTop + 8)} ${f(sex)} ${f(sTop + tail)} L${f(sex + 2)} ${f(sTop + 12 + tail)} Q${f((ssx + sex) / 2)} ${f(sTop + 22)} ${f(ssx + 2)} ${f(sTop + 14)} Z" fill="#0e0e10" stroke="${o.trim}" stroke-width="1" stroke-opacity=".55"/>`;
    bodyG += `<path d="M${f(ssx + 10)} ${f(sTop + 1)} Q${f((ssx + sex) / 2)} ${f(sTop + 9)} ${f(sex - 6)} ${f(sTop + tail + 2)}" fill="none" stroke="${o.accent}" stroke-width="1" stroke-dasharray="3 2.4" opacity=".7"/>`;
    bodyG += `<rect x="${f(sex - 3)}" y="${f(sTop + tail + 2)}" width="9" height="7" rx="2" fill="#a52424" opacity=".95"/>`;
    // side panel
    bodyG += `<path d="M${f(ex - 56)} ${f(ey - 24)} Q${f(ex - 76)} ${f(ey - 6)} ${f(ex - 52)} ${f(ey + 18)} L${f(ex - 24)} ${f(ey + 16)} Q${f(ex - 38)} ${f(ey - 4)} ${f(ex - 26)} ${f(ey - 24)} Z" fill="url(#${u}t)" opacity="0" />`;
    // headlamp
    const lx = hx + 22, ly = hy - 2, lr = o.lamp;
    bodyG += `<polygon points="${f(lx + lr * .6)},${f(ly - lr * .8)} ${f(lx + 210)},${f(ly - 60)} ${f(lx + 210)},${f(ly + 90)} ${f(lx + lr * .6)},${f(ly + lr * .8)}" fill="url(#${u}b)" opacity=".45"/>`;
    bodyG += `<circle cx="${f(lx)}" cy="${f(ly)}" r="${lr + 4}" fill="#121214" stroke="${o.trim}" stroke-width="3"/><circle cx="${f(lx)}" cy="${f(ly)}" r="${lr - 2}" fill="url(#${u}l)"/>`;
    bodyG += `<circle cx="${f(lx - 5)}" cy="${f(ly - 6)}" r="${f(lr * .25)}" fill="rgba(255,255,255,.7)"/>`;
    if (o.screen || o.adv) bodyG += `<path d="M${f(hx + 8)} ${f(hy - 14)} Q${f(hx - 6)} ${f(hy - (o.adv ? 66 : 48))} ${f(hx - 20)} ${f(hy - (o.adv ? 70 : 50))} L${f(hx - 14)} ${f(hy - 10)} Z" fill="rgba(170,200,230,.16)" stroke="rgba(190,215,240,.55)" stroke-width="1.2"/>`;
    if (o.cafe) bodyG += `<path d="M${f(hx + 16)} ${f(hy + 18)} C${f(hx + 44)} ${f(hy + 4)} ${f(hx + 36)} ${f(hy - 24)} ${f(hx + 10)} ${f(hy - 26)}" fill="none" stroke="rgba(0,0,0,0)" />`;
    if (o.adv) { // beak + tall fender
      bodyG += `<path d="M${f(fx - 14)} ${f(cyF - Rf - 14)} L${f(fx + 44)} ${f(cyF - Rf - 4)} L${f(fx + 38)} ${f(cyF - Rf + 4)} L${f(fx - 18)} ${f(cyF - Rf - 4)} Z" fill="url(#${u}t)" stroke="rgba(255,255,255,.2)"/>`;
    }
    const parts = { defs, wheels, frame, engine, body: bodyG, W: 800, H: 420 };
    return parts;
  }

  function bikeSVG(opts, cls) {
    const p = bikeParts(opts);
    return `<svg class="${cls || ''}" viewBox="50 64 640 322" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${(opts && opts.name) || 'Motorcycle illustration'}"><defs>${p.defs}</defs>${p.wheels}${p.frame}${p.engine}${p.body}</svg>`;
  }
  function layerSVG(opts, which) {
    const p = bikeParts(opts);
    return `<svg viewBox="50 64 640 322" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${p.defs}</defs>${p[which]}</svg>`;
  }

  /* ---------- Catalogue (indicative published figures — see site disclaimer) ---------- */
  const BIKES = [
    { id: 'classic', name: 'Classic 350', tag: 'Heritage · Icon', color: '#18181b', accent: '#b08d57', cname: 'Halcyon Grey',
      blurb: 'The shape that defined the brand — teardrop tank, round lamp and a heartbeat you can count.',
      eng: '349 cc air-oil cooled single', power: '20.2 bhp', torque: '27 Nm', gears: '5-speed', weight: '195 kg', cc: 349, hp: 20.2, nm: 27, kg: 195,
      brakes: 'Disc / disc, dual-channel ABS', seat: '805 mm', fuel: '13 L',
      geo: { W: 300, R: 80, rake: 27, tank: 'teardrop', bar: 'upright', eng: 1 } },
    { id: 'interceptor', name: 'Interceptor 650', tag: 'Roadster · Twin', color: '#b24d19', accent: '#e8c98a', cname: 'Canyon Red',
      blurb: 'A parallel-twin with a long, lazy stride — built for horizon-chasing weekends.',
      eng: '648 cc parallel twin, air-oil cooled', power: '47 bhp', torque: '52.3 Nm', gears: '6-speed', weight: '≈ 202 kg', cc: 648, hp: 47, nm: 52.3, kg: 202,
      brakes: 'Disc / disc, dual-channel ABS', seat: '804 mm', fuel: '13.7 L',
      geo: { W: 322, R: 82, rake: 27, tank: 'long', bar: 'wide', eng: 1.28, twin: true, tankS: 1.04 } },
    { id: 'gt', name: 'Continental GT 650', tag: 'Café Racer', color: '#7b1518', accent: '#d9d9de', cname: 'British Racing Green',
      blurb: 'Clip-ons, humped seat and a long fuel tank: the café racer, uncut.',
      eng: '648 cc parallel twin, air-oil cooled', power: '47 bhp', torque: '52.3 Nm', gears: '6-speed', weight: '≈ 198 kg', cc: 648, hp: 47, nm: 52.3, kg: 198,
      brakes: 'Disc / disc, dual-channel ABS', seat: '793 mm', fuel: '12.5 L',
      geo: { W: 316, R: 80, rake: 26, tank: 'cafe', bar: 'clip', eng: 1.28, twin: true, cafe: true, seatDrop: -4, lamp: 21, tankS: 1.05 } },
    { id: 'himalayan', name: 'Himalayan 450', tag: 'Adventure', color: '#46555a', accent: '#e0b25a', cname: 'Kamet White',
      blurb: 'Tall, long-travel and liquid-cooled — for the road that stops being a road.',
      eng: '452 cc liquid-cooled single', power: '39.5 bhp', torque: '40 Nm', gears: '6-speed', weight: '≈ 196 kg', cc: 452, hp: 39.5, nm: 40, kg: 196,
      brakes: 'Disc / disc, switchable ABS', seat: '825 / 845 mm', fuel: '17 L',
      geo: { W: 330, Rf: 92, Rr: 80, rake: 28, fork: 205, tank: 'adv', bar: 'adv', eng: 1.1, adv: true, tankS: 1.0, lamp: 22, seatDrop: -2 } },
    { id: 'hunter', name: 'Hunter 350', tag: 'Urban Roadster', color: '#2d3a2f', accent: '#cfd2d6', cname: 'Rebel Red',
      blurb: 'Compact, quick on its feet and happiest threading a city at dusk.',
      eng: '349 cc air-oil cooled single', power: '20.2 bhp', torque: '27 Nm', gears: '5-speed', weight: '≈ 177 kg', cc: 349, hp: 20.2, nm: 27, kg: 177,
      brakes: 'Disc / disc, dual-channel ABS', seat: '790 mm', fuel: '13 L',
      geo: { W: 280, R: 74, rake: 26, tank: 'teardrop', bar: 'upright', eng: .95, cast: true, tankS: .92, lamp: 22 } },
    { id: 'meteor', name: 'Super Meteor 650', tag: 'Cruiser', color: '#26334f', accent: '#c9a566', cname: 'Astral Blue',
      blurb: 'Low, long and unhurried: forward controls, a deep seat, effortless torque.',
      eng: '648 cc parallel twin, air-oil cooled', power: '47 bhp', torque: '52.3 Nm', gears: '6-speed', weight: '≈ 241 kg', cc: 648, hp: 47, nm: 52.3, kg: 241,
      brakes: 'Disc / disc, dual-channel ABS', seat: '740 mm', fuel: '15.7 L',
      geo: { W: 352, R: 84, Rf: 86, rake: 31, fork: 190, tank: 'cruise', bar: 'wide', eng: 1.26, twin: true, cruiser: true, seatDrop: 16, tankS: 1.0, screen: true, lamp: 25 } }
  ];

  BIKES.forEach(function (b) { b.img = 'assets/bikes/' + b.id + '.webp'; });
  function bikeImg(b, cls) { return '<img class="' + (cls || '') + '" src="' + b.img + '" alt="' + b.name + '" draggable="false" decoding="async">'; }
  global.RE = { bikeParts, bikeSVG, layerSVG, bikeImg, BIKES, mix };
})(window);
