// Robotkroppen, byggd som en människa sedd framifrån (dess vänster är till höger i bild).
// En ny kropp, t.ex. en ko med fyra magar, blir en ny fil med samma fält: phases, focus, organs, spot, draw.
const Human = (() => {
  const throat = new Tube([[0, 212], [0, 250], [0, 300], [2, 400], [6, 470], [20, 512]]);
  const row = (y, a, b) => [0, .25, .5, .75, 1].map(t => [lerp(a, b, t), y + (t === .25 ? -4 : t === .75 ? 4 : 0)]);
  const gut = new Tube([[-26, 625], [-62, 622], [-92, 640], [-94, 678], [-60, 698], [0, 690], [62, 688], [98, 712], [96, 742],
    ...row(752, 72, -80), [-100, 764], ...row(777, -80, 80), [100, 789], ...row(802, 80, -80), [-100, 814], ...row(827, -80, 80), [98, 839], ...row(851, 78, -74), [-104, 842], [-134, 828]]);
  const colon = new Tube([[-138, 838], [-143, 780], [-142, 706], [-112, 690], [-50, 716], [0, 722], [52, 714], [112, 682], [145, 698], [148, 780], [143, 850], [112, 888], [74, 872], [44, 868], [22, 892], [18, 948]]);
  const DUO = .2; // Så stor del av tarmröret som är tolvfingertarm.

  const TORSO = new Path2D('M-60 316C-130 318-196 336-196 410C-196 480-180 540-178 610C-176 690-206 770-196 860C-186 950-110 962 0 962C110 962 186 950 196 860C206 770 176 690 178 610C180 540 196 480 196 410C196 336 130 318 60 316Z');
  const LUNG = 'M-18 372C-30 338-92 332-124 376C-156 424-152 486-134 496C-100 486-60 482-26 492C-14 470-12 410-18 372Z';
  const LIVER = 'M-172 520C-170 486-130 482-80 488C-30 492 20 494 52 510C30 536-6 552-40 578C-80 606-140 626-164 606C-178 584-176 550-172 520Z';

  // Magsäckens form, med vågor som knådar när den arbetar.
  function stomachPath(t, k) {
    const w = i => Math.sin(t * 2.2 - i * 1.3) * 7 * k, p = new Path2D();
    p.moveTo(10, 510); p.bezierCurveTo(20, 502, 30, 500, 36, 498);
    p.bezierCurveTo(48, 462, 112, 458 + w(0), 136 + w(0), 502);
    p.bezierCurveTo(160 + w(1), 560, 136 + w(2), 640 + w(2), 72, 662 + w(3) * .7);
    p.bezierCurveTo(32, 672 + w(4) * .8, -4, 652, -30, 638); p.lineTo(-30, 612);
    p.bezierCurveTo(6, 624, 42, 622 - w(3) * .6, 50 - w(2) * .6, 592); p.bezierCurveTo(58 - w(1) * .6, 560, 42, 534, 10, 510); p.closePath();
    return p;
  }

  // Faserna i ordning, med tid i sekunder vid normal fart. Verkligheten: tuggan 1 min, magen 2–4 h, tunntarmen 3–6 h, tjocktarmen 10–40 h.
  function phases(f) {
    if (f.liquid) return [['fly', .7], ['chew', 2.6], ['throat', 2], ['eso', 2.2], ['stomach', 3], ['duo', 2.5], ['small', 7], ['kidney', 7], ['out', 3.5], ['grow', 4]];
    return [['fly', .7], ['chew', 5.5 * f.chew], ['throat', 2.4], ['eso', 3.4], ['stomach', 9 * f.stomach], ['duo', 6], ['small', 12], ['colon', 11], ['out', 4.2], ['grow', 4.6]];
  }

  // Var i kroppen måltiden är just nu, 0..1 längs varje rör.
  function progress(m) {
    const { id, p } = m, f = m.food, after = (...x) => x.includes(id);
    const r = { vol: 0, gut: [0, 0], colon: [0, 0], fat: 1 };
    if (id === 'eso') r.vol = ease(span(p, .3, 1)); else if (id === 'stomach') r.vol = 1;
    else if (id === 'duo') r.vol = 1 - .6 * p; else if (id === 'small') r.vol = .4 * (1 - span(p, 0, .3));
    if (id === 'duo') r.gut = [0, DUO * ease(p)];
    if (id === 'small') { r.gut = [span(p, .3, 1), DUO + (1 - DUO) * span(p, 0, .72)]; r.fat = f.liquid ? 1 - .95 * p : 1 - .5 * p; if (!f.liquid) r.colon = [0, .13 * span(p, .72, 1)]; }
    if (id === 'colon') r.colon = [.86 * ease(span(p, .25, 1)), .13 + .85 * ease(span(p, 0, .9))];
    if (id === 'out' && !f.liquid) r.colon = [lerp(.86, 1, span(p, .05, .5)), .98 + .02 * span(p, 0, .1)];
    return r;
  }

  const focus = { fly: [0, 220, 1.35], chew: [0, 230, 1.5], throat: [0, 290, 1.55], eso: [10, 390, 1.45], stomach: [10, 560, 1.6], duo: [-10, 640, 1.65], small: [0, 730, 1.55], colon: [0, 770, 1.5], kidney: [0, 760, 1.45], out: [0, 900, 1.3], grow: [0, 640, 1] };
  function spot(m) {
    const r = progress(m), id = m.id;
    if (id === 'fly' || id === 'chew') return { x: 0, y: 200 };
    if (id === 'throat') return throat.at(lerp(0, .25, m.p)); if (id === 'eso') return throat.at(lerp(.25, 1, m.p));
    if (id === 'stomach') return { x: 85, y: 590 }; if (id === 'duo') return gut.at(DUO * .55);
    if (id === 'small') return gut.at(r.gut[1]); if (id === 'colon') return colon.at(r.colon[1]);
    if (id === 'kidney') return { x: 100, y: 640 }; return { x: 0, y: 1010 };
  }
  // Organ man kan peta på: läge, storlek och vilken närbild de visar.
  const organs = [
    { id: 'heart', x: 44, y: 424, r: 36 }, { id: 'mouth', x: 0, y: 195, r: 48, lens: 'chew' }, { id: 'brain', x: 0, y: 68, r: 42 }, { id: 'eso', x: 4, y: 330, r: 26, lens: 'eso' },
    { id: 'stomach', x: 88, y: 570, r: 66, lens: 'stomach' }, { id: 'duo', x: -86, y: 662, r: 34, lens: 'duo' }, { id: 'liver', x: -104, y: 545, r: 62, lens: 'duo' },
    { id: 'bladder', x: -34, y: 902, r: 24, lens: 'kidney' }, { id: 'small', x: 0, y: 795, r: 78, lens: 'small' }, { id: 'colon', x: -140, y: 770, r: 46, lens: 'colon' }, { id: 'colon', x: 146, y: 770, r: 50, lens: 'colon' }, { id: 'lung', x: -90, y: 420, r: 60 },
  ];

  function arm(c, side, hand, e) {
    const S = [side * 186, 372], L = 152, dx = hand.x - S[0], dy = hand.y - S[1], D = Math.min(Math.hypot(dx, dy), L * 2 - 4), a = Math.atan2(dy, dx), k = Math.acos(D / 2 / L);
    const E = [S[0] + Math.cos(a + side * -k) * L, S[1] + Math.sin(a + side * -k) * L], H = [S[0] + Math.cos(a) * D, S[1] + Math.sin(a) * D];
    limb(c, S, E, H, 28, e); dot(c, ...S, 22, '#d9a441', 5); dot(c, ...S, 7, '#8a6424', 3);
    const w = Math.atan2(H[1] - E[1], H[0] - E[0]);
    at(c, H[0], H[1], 1, w, () => { [-.75, 0, .75].forEach(r => at(c, 6, 0, 1, r, () => box(c, 8, -7, 24, 14, 7, '#f0c76a', 4))); dot(c, 6, 0, 18, '#d9a441', 5); });
  }

  function head(c, s) {
    const t = s.clock;
    line(c, [[0, 34], [0, -8]], 13, INK); line(c, [[0, 34], [0, -8]], 5, '#d9a441'); dot(c, Math.sin(t * 3) * 2, -18, 13, mix('#e4574f', '#ffe15a', s.energy), 5);
    for (const q of [-1, 1]) { box(c, q * 132 - 15, 106, 30, 58, 10, '#d9a441', 6); if (s.hot > .1) for (let i = 0; i < 4; i++) { const k = (t * 1.3 + i / 4) % 1; dot(c, q * (148 + k * 70), 130 - k * 50 + Math.sin(i * 9) * 8, 7 + k * 16, `rgba(255,255,255,${(1 - k) * .85 * s.hot})`); } }
    const H = new Path2D('M0 30C82 30 132 74 132 142C132 210 84 252 0 252C-84 252-132 210-132 142C-132 74-82 30 0 30Z');
    c.fillStyle = s.hot > .02 ? mix('#4d9c9e', '#d8493c', s.hot * .8) : '#4d9c9e'; c.globalAlpha = .82; c.fill(H); c.globalAlpha = 1;
    // Hjärna
    about(c, 0, 68, pulse(s, 'brain'), () => { glow(c, 0, 68, 80, s.energy * .7); shape(c, 'M0 44C-14 34-34 38-38 52C-56 54-58 74-44 82C-38 96-14 96 0 88C14 96 38 96 44 82C58 74 56 54 38 52C34 38 14 34 0 44Z', '#f7a3ac'); line(c, [[0, 46], [0, 86]], 3, '#c8616f'); [-1, 1].forEach(q => { line(c, [[q * 14, 54], [q * 24, 62], [q * 14, 70]], 3, '#c8616f'); line(c, [[q * 34, 66], [q * 40, 74]], 3, '#c8616f'); }); });
    // Munhåla och tänder
    const o = clamp(s.mouth), w = 46 + s.smile * 10, h = 8 + o * 36, y = 186;
    const M = new Path2D(); const lift = (1 - o) * 12, sag = (1 - o) * 26; M.moveTo(-w, y - 3 - lift); M.quadraticCurveTo(0, y - 8 + sag, w, y - 3 - lift); M.bezierCurveTo(w, y + h * 1.35 + sag * .75, -w, y + h * 1.35 + sag * .75, -w, y - 3 - lift); M.closePath();
    about(c, 0, 195, pulse(s, 'mouth'), () => {
      shape(c, M, '#5a1f2d', 0); c.save(); c.clip(M); oval(c, 0, y + h * 1.08, 30, 9 + o * 9, '#ee7480');
      for (const m of s.meals) if (m.id === 'chew' && m.bites && !m.food.liquid) { const n = 6 + m.bites * 4, small = 1 - m.p * .6; for (let i = 0; i < n; i++) dot(c, (hash(i) - .5) * 62 + Math.sin(t * 7 + i) * 6, y + h * (.25 + hash(i + 40) * .65) + Math.sin(t * 9 + i * 2) * 3, (4 + hash(i + 9) * 5) * small, i % 3 ? m.food.flesh : m.food.skin); }
      else if (m.id === 'chew' && m.food.liquid && m.p > .1) oval(c, 0, y + h * .9, 40, h * .5, '#5cc8f2');
      for (let i = -3; i < 4; i++) { box(c, i * 13 - 6, y - 14 + (1 - o) * (9 - i * i), 12, 19, 4, '#fff', 2); if (o > .2) box(c, i * 12 - 5.5, y + h * .98 - 5, 11, 15, 4, '#fff', 2); } c.restore(); shape(c, M, 0, 5);
    });
    // Ögon som följer maten
    const blink = (t % 4.3) < .13 || s.squint ? .1 : 1;
    for (const q of [-1, 1]) {
      const x = q * 52, Y = 130; oval(c, x, Y, 27, 29 * blink, '#fff', 5);
      if (blink === 1) { const a = Math.atan2(s.look.y - Y, s.look.x - x), k = Math.min(10, Math.hypot(s.look.x - x, s.look.y - Y) / 12); dot(c, x + Math.cos(a) * k, Y + Math.sin(a) * k, 14, INK); dot(c, x + Math.cos(a) * k - 5, Y + Math.sin(a) * k - 6, 5, '#fff'); }
      oval(c, q * 88, 176, 17, 11, `rgba(255,120,110,${.45 + s.hot * .5})`);
      if (s.hot > .1) nut(c, 'water', q * 104, 90 + (t * 40 + q * 14 + 40) % 60, 7);
    }
    c.strokeStyle = INK; c.lineWidth = 7; c.stroke(H); line(c, [[-102, 100], [-84, 72], [-62, 56]], 11, 'rgba(255,255,255,.75)'); dot(c, -108, 120, 5, 'rgba(255,255,255,.75)');
  }

  function draw(c, s) {
    const t = s.clock, e = s.energy, breath = 1 + Math.sin(t * 1.6) * .025;
    for (const q of [-1, 1]) { limb(c, [q * 92, 930], [q * 96, 985], [q * 104, 1036], 34, e); shape(c, `M${q * 70} 1058C${q * 72} 1024 ${q * 150} 1020 ${q * 164} 1058Z`, '#d9a441', 6); }
    // Hals
    box(c, -46, 236, 92, 96, 14, 'rgba(77,156,158,.95)', 7);
    const g = c.createLinearGradient(-200, 320, 200, 960); g.addColorStop(0, 'rgba(66,146,150,.86)'); g.addColorStop(1, 'rgba(24,84,98,.93)'); c.fillStyle = g; c.fill(TORSO);
    c.save(); c.clip(TORSO);
    // Skelett i metall: revben, ryggrad, bäcken
    for (let i = 0; i < 6; i++) shape(c, `M-8 ${350 + i * 27}C-90 ${330 + i * 27}-160 ${350 + i * 28}-172 ${402 + i * 24}M8 ${350 + i * 27}C90 ${330 + i * 27} 160 ${350 + i * 28} 172 ${402 + i * 24}`, 0, 9, 'rgba(190,222,220,.38)');
    for (let i = 0; i < 26; i++) box(c, -11, 326 + i * 22, 22, 15, 5, 'rgba(190,222,220,.42)');
    shape(c, 'M-12 850C-70 800-150 800-176 846C-160 900-90 940-12 912M12 850C70 800 150 800 176 846C160 900 90 940 12 912', 'rgba(190,222,220,.16)', 8, 'rgba(190,222,220,.36)');
    // Blodådror
    const vein = (d, col) => shape(c, d, 0, 5, col);
    vein('M50 450C70 560 -14 600 -10 930M50 430C100 350 150 350 190 372M30 420C-60 350-140 350-190 372M36 400C20 330 34 280 30 200', 'rgba(232,80,76,.8)');
    vein('M28 450C-30 480-18 600 -20 930M-86 560C-60 520 0 470 30 446M-20 760C-40 700-60 640-80 580', 'rgba(92,140,226,.8)');
    // Lungor och luftstrupe
    for (const q of [1, -1]) { c.save(); c.scale(q, 1); about(c, -80, 420, breath * pulse(s, 'lung'), () => { shape(c, LUNG, 'rgba(244,164,164,.9)'); shape(c, 'M-24 398C-60 400-90 420-104 452M-62 406C-78 390-96 384-108 388M-84 422C-80 446-70 460-60 466', 0, 4, '#c96a74'); }); c.restore(); }
    // Njurar och urinblåsa
    const work = s.kidney;
    for (const q of [-1, 1]) { shape(c, `M${q * 100} 650C${q * 60} 720 ${q * 40} 840 ${-34 + q * 12} 888`, 0, 7, INK); shape(c, `M${q * 100} 650C${q * 60} 720 ${q * 40} 840 ${-34 + q * 12} 888`, 0, 4, '#f2dc7a'); c.save(); c.scale(q, 1); glow(c, 122, 636, 60, work * .8, '120,220,255'); shape(c, 'M112 600C146 590 160 630 148 664C140 684 112 684 108 664C106 650 120 644 116 630C112 620 104 606 112 600Z', '#b0413e'); c.restore(); }
    // Bukspottkörtel
    shape(c, 'M-76 660C-50 640-10 654 30 640C70 626 110 600 134 604C140 622 100 646 60 662C20 678-50 690-76 660Z', '#f3c27c');
    // Tarmar
    about(c, 0, 790, pulse(s, 'small'), () => pipe(c, gut, 18, '#f3a59b', '#ffd0c6'));
    // Tjocktarm med sina bubblor
    about(c, 0, 790, pulse(s, 'colon'), () => {
      const n = 40, P = Array.from({ length: n }, (_, i) => colon.at(i / (n - 1))), R = i => i > n - 6 ? 13 : 19 + Math.sin(t * 2 - i * .8) * s.colonWork * 1.6;
      shape(c, 'M-140 850C-150 872-132 884-142 902', 0, 15, INK); shape(c, 'M-140 850C-150 872-132 884-142 902', 0, 9, '#d98478');
      P.forEach((q, i) => dot(c, q.x, q.y, R(i) + 3.5, INK)); P.forEach((q, i) => dot(c, q.x, q.y, R(i), '#d98478')); P.forEach((q, i) => i < n - 5 && dot(c, q.x - 6, q.y - 6, 5, '#eeaa9c'));
    });
    // Innehållet i tarmarna
    for (const m of s.meals) {
      const r = progress(m), f = m.food, sm = m.id === 'small' ? m.p : m.id === 'duo' ? 0 : 1;
      if (r.gut[1] > r.gut[0]) { gut.fill(c, r.gut[0], r.gut[1], 8.5 * lerp(.35, 1, r.fat), f.liquid ? '#5cc8f2' : mix(mix(f.mash, '#d9b25a', .4), mix('#a88a3e', f.poop, .4), sm), t);
        if (!f.liquid) for (let i = 0; i < 26; i++) { const u = lerp(r.gut[0], r.gut[1], hash(i + 5)), q = gut.at(u), k = f.bits[i % f.bits.length]; if (k === 'fib' || hash(i + 70) > sm) dot(c, q.x + Math.sin(t * 4 + i) * 3, q.y + Math.cos(t * 4 + i) * 3, 2.6, NUT[k]); } }
      if (r.colon[1] > r.colon[0]) { const dry = m.id === 'colon' ? m.p : m.id === 'out' ? 1 : 0; colon.fill(c, r.colon[0], r.colon[1], lerp(13, 11, dry), mix(mix('#a88a3e', f.poop, .4), f.poop, dry), t * .5, lerp(.3, .16, dry));
        if (f.kernels) for (let i = 0; i < 9; i++) { const q = colon.at(lerp(r.colon[0], r.colon[1], hash(i + 2))); oval(c, q.x + hash(i) * 8 - 4, q.y, 4, 3, '#ffd23f', 1.2); }
        if (f.gas && m.id === 'colon') for (let i = 0; i < 9; i++) { const k = (t * .3 + i / 9) % 1, q = colon.at(lerp(.1, .95, hash(i + 30))); dot(c, q.x, q.y - k * 10, 4 + 5 * Math.sin(k * 3.1), 'rgba(196,240,130,.75)', 1.2); } }
    }
    // Lever och gallblåsa
    about(c, -90, 550, pulse(s, 'liver') * (1 + s.liver * .02 * Math.sin(t * 5)), () => { shape(c, LIVER, '#a5423c', 5); shape(c, 'M-60 492C-66 530-80 560-106 600', 0, 4, '#7f2d2d'); eyeShine(c, -140, 510, 18, 7, -.2); });
    shape(c, 'M-66 616C-70 630-74 640-84 648', 0, 11, INK); shape(c, 'M-66 616C-70 630-74 640-84 648', 0, 5, '#9ec53a'); oval(c, -68, 600, 15, 21 - s.bile * 5, '#8fbf3a', 4, .3); eyeShine(c, -73, 592, 3, 6, .3);
    // Magsäck, genomskuren
    about(c, 70, 570, pulse(s, 'stomach'), () => {
      const S = stomachPath(t, .25 + s.churn); shape(c, S, '#8f3240', 0); c.save(); c.clip(S);
      const top = lerp(662, 520, clamp(s.vol)), col = s.chyme || '#d9c257';
      c.beginPath(); c.moveTo(-60, 700); for (let x = -60; x <= 170; x += 10) c.lineTo(x, top + Math.sin(x * .05 + t * 4) * (2 + s.churn * 6)); c.lineTo(170, 700); c.fillStyle = col; c.fill();
      for (const m of s.meals) { const r = progress(m), f = m.food; if (r.vol && !f.liquid) { const melt = m.id === 'eso' ? 0 : m.id === 'stomach' ? m.p : 1; for (let i = 0; i < 22 * r.vol; i++) { const a = t * (.7 + hash(i) * .8) + i * 2.4, sz = (4 + hash(i + 20) * 9) * (1 - melt * .8); dot(c, 78 + Math.cos(a) * (24 + hash(i + 7) * 34), lerp(610, 580, r.vol) + Math.sin(a * 1.1) * 38, sz, i % 3 ? f.flesh : f.skin, sz > 4 ? 1.5 : 0); } } }
      for (let i = 0; i < 9; i++) { const k = (t * .55 + hash(i)) % 1, y = lerp(655, top, k); if (s.vol > .08) dot(c, 30 + hash(i + 3) * 90, y, 2 + hash(i + 6) * 4, 'rgba(255,255,220,.6)'); }
      c.restore(); shape(c, S, 0, 15, INK); shape(c, S, 0, 9, '#f08d8d'); line(c, [[134, 520], [142, 560], [134, 600]], 4, '#ffc4bd');
    });
    c.restore();
    // Matstrupe och matklumpar
    for (let i = 0; i < 5; i++) box(c, -34, 262 + i * 19, 17, 14, 5, 'rgba(210,236,240,.85)', 3);
    pipe(c, throat, 17, '#f29a94');
    for (const m of s.meals) if (m.id === 'throat' || m.id === 'eso') { const h = m.id === 'throat' ? lerp(0, .25, m.p) : lerp(.25, 1.5, m.p); for (let i = 0; i < (m.id === 'throat' ? 1 : 4); i++) { const u = h - i * .16; if (u < 0 || u > 1) continue; const q = throat.at(u); if (m.food.liquid) nut(c, 'water', q.x, q.y, 11); else { oval(c, q.x, q.y, 13, 17, INK); oval(c, q.x, q.y, 10, 14, m.food.mash); dot(c, q.x - 3, q.y - 3, 3, m.food.skin); } } }
    // Hjärta
    const beat = Math.pow(Math.abs(Math.sin(t * 2.6)), 8); glow(c, 44, 424, 110, .15 + e * .75);
    about(c, 44, 424, (1 + beat * .13) * pulse(s, 'heart'), () => { shape(c, 'M44 460C6 432 8 398 28 396C38 396 42 402 44 408C48 400 56 396 64 398C84 402 82 434 44 460Z', '#e8403f', 5); eyeShine(c, 28, 412, 5, 8, .4); });
    // Urinblåsa
    about(c, -34, 902, pulse(s, 'bladder'), () => { const B = new Path2D('M-34 876C-10 876-6 902-14 916C-20 928-48 928-54 916C-62 902-58 876-34 876Z'); shape(c, B, '#f6d9c8', 0); c.save(); c.clip(B); c.fillStyle = s.pee; c.fillRect(-70, lerp(928, 878, clamp(s.bladder)), 80, 60); c.restore(); shape(c, B, 0, 4); });
    // Glaset
    c.strokeStyle = INK; c.lineWidth = 8; c.stroke(TORSO); shape(c, 'M-172 400C-168 370-150 350-124 344', 0, 12, 'rgba(255,255,255,.7)'); shape(c, 'M-170 430L-168 446', 0, 12, 'rgba(255,255,255,.7)'); shape(c, 'M176 800C180 850 172 900 140 924', 0, 8, 'rgba(255,255,255,.35)');
    for (const [x, y] of [[-150, 372], [150, 372], [-168, 900], [168, 900]]) { dot(c, x, y, 7, '#d9a441', 3); }
    box(c, -58, 306, 116, 20, 10, '#d9a441', 6); head(c, s);
  }
  const idleHands = [{ x: -226, y: 650 }, { x: 226, y: 650 }];
  return { id: 'human', name: 'Människorobot', foods: ['apple', 'banana', 'carrot', 'corn', 'beet', 'bread', 'cheese', 'egg', 'chicken', 'beans', 'chili', 'water'],
    oral: ['fly', 'chew', 'throat'], hands: idleHands, pot: 0, bubble: { x: -178, y: 22, d: [[-140, 108, 7], [-156, 88, 11]] },
    portrait(c, s) { draw(c, s); arm(c, -1, { x: -226, y: 650 }, s.energy); arm(c, 1, { x: 226 + Math.sin(s.clock * 6) * 14, y: 170 }, s.energy); }, frame: [0, 520, 1150], face(c, s) { head(c, s); }, faceAt: [0, 135, 330], phases, progress, focus, spot, organs, draw, arm, gut, colon, DUO, mouth: { x: 0, y: 222 }, out: { x: 18, y: 942 }, pee: { x: -34, y: 955, cx: -30, cy: 975 }, heart: [44, 424], liver: [-90, 550], kidneys: [[-124, 638], [124, 638]], bladder: [-34, 895], limbs: [[0, 68], [-190, 372], [190, 372], [-100, 1000], [100, 1000]] };
})();
