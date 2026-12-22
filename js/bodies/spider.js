// Spindeln, sedd från sidan med huvudet åt vänster. Den smälter maten UTANFÖR kroppen och dricker sedan upp den.
const Spider = (() => {
  const PREY = [-405, 702], HEART = [170, 546];
  // Ett enda långt rör: mun, genom hjärnan, sugmage, midja, bakkropp, avföringssäck, bakdel.
  const tube = new Tube([[-318, 738], [-262, 742], [-205, 722], [-150, 706], [-80, 700], [-18, 694], [30, 690], [110, 688], [210, 690], [300, 696], [345, 704], [398, 738]]);
  // Mellantarmens blindsäckar, som fyller nästan hela bakkroppen.
  const sacs = []; for (let i = 0; i < 7; i++) for (const q of [-1, 1]) { const x = 62 + i * 38, l = (q < 0 ? [54, 82, 94, 96, 92, 80, 56] : [34, 62, 76, 76, 40, 34, 26])[i]; sacs.push(new Tube([[x, 689], [x + 5, 689 + q * l * .5], [x + (i - 3) * 5, 689 + q * l]])); }
  const stubs = [[-120, -196], [-104, -150], [-66, -98], [-44, -58]].map(([a, b], i) => new Tube([[a, 712], [(a + b) / 2, 742], [b, 776 + (i % 2) * 5]])); // ...och ut mot benen
  const HEAD = new Path2D('M-20 700C-22 632-70 586-150 580C-240 574-322 606-332 676C-338 730-318 768-270 790C-200 812-90 810-46 780C-24 762-20 736-20 700Z');
  const ABD = new Path2D('M6 690C2 590 60 498 190 488C320 482 402 560 414 660C420 716 414 756 384 786C330 830 180 838 96 806C36 782 10 744 6 690Z');

  const phases = () => [['fly', .9], ['bite', 4], ['wrap', 5], ['spit', 6.5], ['suck', 6.5], ['pump', 5.5], ['branch', 10], ['malp', 6.5], ['out', 4], ['grow', 4.6]];
  function progress(m) {
    const { id, p } = m; return { vol: 0, gut: [0, 0], colon: [0, 0], fat: 1,
      melt: { spit: p, suck: 1 }[id] || 0, left: { suck: 1 - p, fly: 1, bite: 1, wrap: 1, spit: 1 }[id] ?? 0,
      stom: { suck: span(p, .15, .6) * .9, pump: 1 - p }[id] || 0, sacs: { suck: p * .15, pump: .15 + p * .85, branch: 1 - p * .62, malp: .38, out: .36, grow: .34 }[id] || 0, waste: { branch: p * .3, malp: .3 + p * .7, out: 1 - span(p, .1, .5) }[id] || 0 };
  }
  const F = [-345, 705, 1.75], focus = { fly: F, bite: F, wrap: F, spit: F, suck: [-280, 700, 1.7], pump: [-110, 690, 1.7], branch: [190, 660, 1.5], malp: [290, 680, 1.7], out: [330, 830, 1.3], grow: [0, 700, 1] };
  function spot(m) { const { id, p } = m; if (id === 'suck') return tube.at(p * .16); const q = { bite: [-368, 716], wrap: PREY, fly: PREY, spit: PREY, pump: [-80, 700], branch: [185, 640], malp: [330, 700] }[id] || [425, 1010]; return { x: q[0], y: q[1] }; }
  const organs = [
    { id: 'heart', x: 170, y: 540, r: 44 }, { id: 'brain', x: -152, y: 706, r: 34 }, { id: 'pump', x: -78, y: 700, r: 38, lens: 'pump' }, { id: 'venom', x: -170, y: 622, r: 32, lens: 'bite' }, { id: 'fang', x: -345, y: 738, r: 38, lens: 'suck' },
    { id: 'branch', x: 180, y: 670, r: 74, lens: 'branch' }, { id: 'malp', x: 340, y: 700, r: 32, lens: 'malp' }, { id: 'silk', x: 290, y: 782, r: 46, lens: 'wrap' }, { id: 'lung', x: 76, y: 772, r: 34 },
  ];
  function tick(s, dt) { s.sp ||= { stom: .1, sacs: .18, waste: .1 }; s.silk ??= .5; const w = { stom: .1, sacs: .18, waste: .1 }; for (const m of s.meals) { const r = progress(m); for (const k in w) w[k] = Math.max(w[k], r[k]); if (['suck', 'pump', 'branch'].includes(m.id)) s.juice = m.food.mash; } for (const k in w) s.sp[k] = lerp(s.sp[k], w[k], 1 - Math.exp(-5 * dt)); }

  // Bytet i nätet: sprattlar, lindas in, blir soppa och sugs ut tills bara skalet är kvar.
  function prey(c, m, t) {
    const { id, p, food: f } = m, [X, Y] = PREY, o = ['bite', 'wrap', 'spit', 'suck', 'pump'].indexOf(id); if (o < 0 || (id === 'pump' && p > .6)) return;
    const wrap = o > 1 ? 1 : id === 'wrap' ? p : 0, melt = id === 'spit' ? p : o > 2 ? 1 : 0, left = id === 'suck' ? 1 - p : o === 4 ? 0 : 1, wig = id === 'bite' ? (1 - p) * Math.sin(t * 30) * .16 : 0, fall = o === 4 ? p / .6 : 0;
    c.save(); c.globalAlpha = 1 - span(fall, .7, 1); at(c, X - fall * 30, Y + fall * fall * 320, [1.1 - (1 - left) * .3, 1.1 - (1 - left) * .18], wig + fall * 2 + (id === 'wrap' ? Math.sin(t * 5) * .12 : 0), () => {
      if (wrap < 1) f.draw(c); if (!wrap) return; const E = new Path2D(); E.ellipse(0, 0, 50, 42, 0, 0, TAU); c.save(); c.beginPath(); c.rect(-60, -60, 120, 120 * wrap); c.clip(); c.fillStyle = '#fbf7ec'; c.fill(E); c.clip(E);
      for (let i = -7; i < 8; i++) { line(c, [[-54, i * 13 - 12], [54, i * 13 + 14]], 2.5, '#cfc8b8'); line(c, [[-54, i * 15 + 14], [54, i * 15 - 12]], 2, '#e2dccd'); }
      if (o > 1) { const w = Math.min(1, o > 2 ? 1 : p * 5); at(c, 0, 0, w * .9, 0, () => { const I = new Path2D(); I.ellipse(0, 2, 40, 31, 0, 0, TAU); c.fillStyle = '#4c3140'; c.fill(I); c.clip(I); if (melt < 1) { c.globalAlpha = 1 - melt; at(c, 0, 2, .66, 0, () => f.draw(c)); c.globalAlpha = 1; } c.globalAlpha *= clamp(melt * 1.3); c.beginPath(); c.moveTo(-60, 60); const top = lerp(34, -20, left); for (let x = -60; x <= 60; x += 6) c.lineTo(x, top + Math.sin(x * .13 + t * 5) * 3); c.lineTo(60, 60); c.fillStyle = f.mash; c.fill(); for (let i = 0; i < 7; i++) dot(c, hash(i) * 70 - 35, lerp(32, top, (t * .5 + hash(i + 3)) % 1), 3, 'rgba(255,255,230,.6)'); c.lineWidth = 5; c.strokeStyle = f.skin; c.stroke(I); }); }
      c.restore(); c.save(); c.beginPath(); c.rect(-60, -60, 120, 120 * wrap); c.clip(); shape(c, E, 0, 5); c.restore();
    }); c.restore();
  }
  function web(c, t) {
    const [X, Y] = PREY, A = [], sag = Math.sin(t * 1.6) * 3; for (let i = 0; i < 11; i++) { const a = i * TAU / 11 + .2; A.push([Math.cos(a), Math.sin(a)]); }
    for (const [w, col] of [[5, 'rgba(28,42,49,.35)'], [2.5, 'rgba(255,255,255,.95)']]) { c.beginPath(); for (const [a, b] of A) { c.moveTo(X, Y); c.lineTo(X + a * (b < -.6 ? 260 : 108), Y + b * (b < -.6 ? 260 : 108) + sag); } for (let r = 22; r < 105; r += 17) for (let i = 0; i <= 11; i++) { const [a, b] = A[i % 11], [d, e] = A[(i + 10) % 11]; i ? c.quadraticCurveTo(X + (a + d) * r * .43, Y + (b + e) * r * .43 + sag, X + a * r, Y + b * r + sag) : c.moveTo(X + a * r, Y + b * r + sag); } c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
  }
  function leg(c, a, b, d, w, e) { limb(c, a, b, d, w, e); for (const [x, y] of [[lerp(b[0], d[0], .3), lerp(b[1], d[1], .3)], [lerp(b[0], d[0], .55), lerp(b[1], d[1], .55)]]) for (const q of [-1, 1]) line(c, [[x + q * w * .6, y], [x + q * w * 1.15, y - 9]], 3, INK); dot(c, ...d, w * .5, '#3a4a52', 4); }

  function head(c, s) {
    const t = s.clock, blink = (t % 4.7) < .13 || s.squint, eye = (x, y, r) => { oval(c, x, y, r, blink ? r * .1 : r, r > 15 ? '#fff' : INK, r > 15 ? 5 : 3); if (blink) return; if (r > 15) { const a = Math.atan2(s.look.y - y, s.look.x - x), k = Math.min(r * .32, Math.hypot(s.look.x - x, s.look.y - y) / 14); dot(c, x + Math.cos(a) * k, y + Math.sin(a) * k, r * .58, INK); dot(c, x + Math.cos(a) * k - r * .18, y + Math.sin(a) * k - r * .24, r * .22, '#fff'); } else dot(c, x - r * .25, y - r * .3, r * .32, '#fff'); };
    // Åtta ögon: två stora och sex små
    eye(-294, 668, 25); eye(-236, 662, 28); eye(-300, 624, 8); eye(-274, 612, 10); eye(-242, 607, 10); eye(-214, 613, 8); eye(-196, 640, 8); eye(-200, 672, 7); oval(c, -214, 704, 13, 8, 'rgba(255,120,110,.6)');
    c.beginPath(); c.moveTo(-290, 708); c.quadraticCurveTo(-264, 726 + s.smile * 7, -236, 704); c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
  }
  function fangs(c, s) { // Käkklor med ihåliga gifttänder
    const m = s.meals.find(m => ['bite', 'spit', 'suck'].includes(m.id)), g = m ? 1 : 0, k = s.fang = lerp(s.fang || 0, g, .12), t = s.clock, jab = m && m.id === 'bite' ? Math.sin(t * 9) * 4 : 0;
    for (const q of [1, 0]) at(c, -306 + q * 20, 734 + q * 6, 1, -k * .32 + jab * .01, () => { shape(c, 'M18-18C-10-28-44-8-46 14C-44 32-16 36 6 24C24 14 30-8 18-18Z', q ? '#3f8385' : '#5fb0af', 5); shape(c, 'M-44 6C-68 8-78 26-72 48C-62 36-50 32-34 26Z', '#ffe9b0', 4); dot(c, -36, 16, 7, '#d9a441', 3); });
    if (m && m.id !== 'suck') for (let i = 0; i < 4; i++) { const u = (t * 1.1 + i / 4) % 1; dot(c, lerp(-368, -400, u), lerp(752, 716, u), 4.5, m.id === 'bite' ? '#b78cff' : '#c6e052', 2); }
    if (m && m.id === 'suck') for (let i = 0; i < 6; i++) { const u = (t * .9 + i / 6) % 1; dot(c, lerp(-396, -322, u), lerp(712, 738, u), 5, m.food.mash, 2); }
  }

  function draw(c, s) {
    const t = s.clock, e = s.energy, sw = i => Math.sin(t * 1.7 + i * 1.4) * 5; if (!s.sp) tick(s, 0); const L = s.sp, juice = mix(s.juice || '#d8b072', '#ffe08a', .45), pumping = s.meals.some(m => ['suck', 'pump'].includes(m.id)), out = s.meals.some(m => m.id === 'out' && m.p < .5);
    if (s.webOn !== false) web(c, t);
    // Bortre benen, höga bågar bakom kroppen
    [[[-222, 660], [-352, 520], [-456, 1034]], [[-172, 640], [-236, 470], [-300, 1034]], [[-104, 640], [0, 440], [66, 1034]], [[-60, 660], [250, 420], [330, 1034]]].forEach(([a, b, d], i) => { leg(c, a, [b[0] + sw(i), b[1] + sw(i + 2)], d, 20, e); });
    // Bakkropp
    const g = c.createLinearGradient(0, 490, 200, 830); g.addColorStop(0, 'rgba(66,146,150,.92)'); g.addColorStop(1, 'rgba(24,84,98,.95)'); c.fillStyle = g; box(c, -34, 672, 60, 44, 14, '#4d9c9e', 7); c.fillStyle = g; c.fill(ABD); c.save(); c.clip(ABD);
    // Öppet blodomlopp: blått blod flyter fritt
    for (let i = 0; i < 26; i++) { const k = (t * .06 + hash(i)) % 1; dot(c, 20 + hash(i + 4) * 380, 500 + ((k + hash(i + 9)) % 1) * 320, 4 + hash(i + 2) * 4, 'rgba(110,170,255,.4)'); }
    // Boklunga: tunna blad som sidor i en bok
    about(c, 76, 772, pulse(s, 'lung') * (1 + Math.sin(t * 1.5) * .02), () => { shape(c, 'M44 762C52 740 102 742 114 760C118 784 96 800 74 796C54 792 42 782 44 762Z', '#f4a4a4', 4); for (let i = 0; i < 6; i++) line(c, [[54 + i * 10, 757], [58 + i * 9, 786]], 3, '#c96a74'); });
    // Silkeskörtlar och spinnvårtor
    about(c, 290, 782, pulse(s, 'silk'), () => { for (const [x, y, r] of [[222, 780, 15], [258, 790, 18], [300, 784, 17]]) { shape(c, new Path2D(`M${x + 8} ${y}C${x + 40} ${y + 20} 360 ${y + 4} 392 772`), 0, 9, INK); shape(c, new Path2D(`M${x + 8} ${y}C${x + 40} ${y + 20} 360 ${y + 4} 392 772`), 0, 4.5, '#fbf7ec'); oval(c, x, y, r * 1.35, r, mix('#a9b9b4', '#fffdf4', s.silk ?? .5), 4); eyeShine(c, x - 6, y - 5, 5, 3); } });
    // Mellantarm med blindsäckar
    about(c, 185, 680, pulse(s, 'branch'), () => { for (const q of sacs) { q.draw(c, 33, INK); } for (const q of sacs) q.draw(c, 26, '#8f4f45'); sacs.forEach((q, i) => { if (L.sacs > .05) q.fill(c, 0, L.sacs, 11, juice, t + i, .16); }); });
    // Malpighiska kärl: tunna trådar som samlar avfall
    for (const d of ['M330 696C300 650 250 640 200 612C160 590 120 612 90 602', 'M334 692C322 630 290 600 250 588C220 578 200 590 176 580', 'M334 712C290 736 230 734 180 748']) { shape(c, d, 0, 8, INK); shape(c, d, 0, 4, '#fff3b8'); }
    if (s.meals.some(m => m.id === 'malp')) for (let i = 0; i < 9; i++) { const u = (t * .35 + i / 9) % 1, q = i % 2 ? [lerp(110, 330, u), lerp(604, 694, u * u)] : [lerp(186, 332, u), lerp(748, 710, u)]; dot(c, q[0], q[1], 4.5, '#fff', 2); }
    c.restore();
    // Framkropp
    c.fillStyle = '#4d9c9e'; c.globalAlpha = .92; c.fill(HEAD); c.globalAlpha = 1; c.save(); c.clip(HEAD);
    for (const q of stubs) { q.draw(c, 21, INK); } for (const q of stubs) { q.draw(c, 15, '#8f4f45'); if (L.sacs > .1) q.fill(c, 0, L.sacs, 5, juice, t); }
    // Sugmagens muskler, fästa i taket och golvet
    const beat = pumping ? .5 + .5 * Math.sin(t * 6) : .15 + .1 * Math.sin(t * 1.5), h = 17 + beat * 17; for (let i = -2; i < 3; i++) for (const q of [-1, 1]) { line(c, [[-79 + i * 11, 700 + q * h], [-79 + i * 15, 700 + q * (q < 0 ? 112 : 86)]], 9, INK); line(c, [[-79 + i * 11, 700 + q * h], [-79 + i * 15, 700 + q * (q < 0 ? 112 : 86)]], 5, '#e4574f'); }
    // Hjärnan ligger som en ring runt matstrupen
    about(c, -152, 706, pulse(s, 'brain'), () => { glow(c, -152, 706, 62, e * .7); shape(c, 'M-186 700C-196 672-164 658-150 668C-132 656-108 676-116 702C-110 734-134 748-152 738C-172 750-198 730-186 700Z', '#f7a3ac', 4.5); });
    c.restore();
    pipe(c, tube, 11, '#f29a94'); 
    about(c, -152, 706, pulse(s, 'brain'), () => { shape(c, 'M-184 696C-186 674-164 664-150 672C-134 662-114 676-118 694C-140 702-164 704-184 696Z', '#f7a3ac', 3.5); line(c, [[-150, 674], [-150, 694]], 2.5, '#c8616f'); });
    about(c, -78, 700, pulse(s, 'pump'), () => { oval(c, -79, 700, 29, h + 4, '#8f3240', 11); c.strokeStyle = '#f08d8d'; c.lineWidth = 6; c.stroke(); if (L.stom > .12) oval(c, -79, 700, 23 * Math.min(1, .4 + L.stom), h * Math.min(1, .35 + L.stom * .7), juice); });
    for (const m of s.meals) { const f = m.food, p = m.p; if (m.id === 'suck') tube.fill(c, 0, .33 * span(p, 0, .3), 5, f.mash, t, .3); if (m.id === 'pump') tube.fill(c, .3, lerp(.36, .82, span(p, 0, .6)), 5, f.mash, t, .3); if (m.id === 'branch') tube.fill(c, .45, .82, lerp(5, 2, p), f.mash, t); if (m.id === 'out') tube.fill(c, .9, lerp(.92, 1, span(p, 0, .15)), 5.5 * (1 - span(p, .25, .5)), '#fffdf4', t); }
    // Avföringssäcken
    about(c, 340, 700, pulse(s, 'malp'), () => { const B = new Path2D(); B.ellipse(340, 700, 25, 28, .3, 0, TAU); c.fillStyle = '#a9785c'; c.fill(B); c.save(); c.clip(B); c.fillStyle = '#fffdf4'; c.fillRect(310, lerp(730, 674, L.waste), 60, 70); for (let i = 0; i < 6; i++) if (hash(i + 5) < L.waste) dot(c, 324 + hash(i) * 32, 722 - hash(i + 2) * 34 * L.waste, 2.5, '#5d5148'); c.restore(); shape(c, B, 0, 4.5); });
    // Hjärtat: ett långt rör längs ryggen med blått blod
    about(c, HEART[0], HEART[1], (1 + Math.pow(Math.abs(Math.sin(t * 2.3)), 8) * .06) * pulse(s, 'heart'), () => { glow(c, 170, 546, 110, .1 + e * .5); const H = new Tube([[46, 604], [90, 556], [170, 530], [250, 532], [322, 566]]); H.draw(c, 30, INK); H.draw(c, 22, '#5c8ce2'); for (let i = 0; i < 6; i++) { const u = 1 - (t * .5 + i / 6) % 1, q = H.at(u); dot(c, q.x, q.y, 5, '#bcd5ff'); } for (const u of [.25, .5, .75]) { const q = H.at(u); oval(c, q.x, q.y - 6, 3, 5, '#2f5aa8'); } });
    // Giftkörtel
    about(c, -170, 622, pulse(s, 'venom'), () => { shape(c, 'M-196 626C-222 640-214 700-300 736', 0, 9, INK); shape(c, 'M-196 626C-222 640-214 700-300 736', 0, 4.5, '#b78cff'); shape(c, 'M-200 624C-196 604-150 600-134 616C-128 632-150 640-170 638C-188 638-200 636-200 624Z', '#9a6cf0', 4.5); eyeShine(c, -180, 615, 9, 3); });
    c.lineWidth = 8; c.strokeStyle = INK; c.stroke(HEAD); c.stroke(ABD); shape(c, 'M40 600C62 550 104 520 156 510', 0, 12, 'rgba(255,255,255,.65)'); shape(c, 'M-120 596C-90 600-66 612-50 632', 0, 9, 'rgba(255,255,255,.6)');
    for (const y of [764, 782]) shape(c, new Path2D(`M388 ${y - 6}L418 ${y - 2}L414 ${y + 9}L386 ${y + 8}Z`), '#d9a441', 4); if (out) oval(c, 404, 742, 9, 9, '#fffdf4', 4);
    for (const [x, y] of [[66, 742], [396, 640]]) dot(c, x, y, 7, '#d9a441', 3);
    // Bytet, käkarna och de främre benen
    for (const m of s.meals) prey(c, m, t); head(c, s); fangs(c, s);
    const spin = s.meals.some(m => m.id === 'wrap'), hold = s.meals.some(m => ['bite', 'wrap', 'spit', 'suck'].includes(m.id)), k = s.hold = lerp(s.hold || 0, hold ? 1 : 0, .1), r = spin ? Math.sin(t * 11) * 13 : 0, joy = s.smile > .8 && !hold ? Math.abs(Math.sin(t * 7)) * 40 : 0;
    if (spin) { const q = PREY; shape(c, new Path2D(`M402 776C300 900-120 930${' '}-250 880C-330 850-390 800 ${q[0] + r * 2} ${q[1] + 34}`), 0, 5, 'rgba(28,42,49,.4)'); shape(c, new Path2D(`M402 776C300 900-120 930 -250 880C-330 850-390 800 ${q[0] + r * 2} ${q[1] + 34}`), 0, 3, '#fff'); }
    leg(c, [-62, 778], [96 + sw(1), 868], [178, 1044], 24, e); leg(c, [-114, 792], [-46 + sw(2), 890], [-14, 1044], 24, e); leg(c, [-170, 794], [-196 + sw(3), 902], [-214, 1044], 24, e);
    leg(c, [-226, 784], [lerp(-318, -330, k), lerp(872, 846, k) - joy], [lerp(-384, -400 + r, k), lerp(1044, 756 - r * .5, k) - joy * 3], 24, e);
    for (const [x, y] of [[-62, 778], [-114, 792], [-170, 794], [-226, 784]]) dot(c, x, y, 16, '#d9a441', 4.5);
  }
  return { id: 'spider', name: 'Spindelrobot', wide: true, foods: ['housefly', 'hopper'], oral: ['fly', 'bite', 'wrap', 'spit', 'suck'], home: 'branch', peeCol: '#fffdf4', mess: 'splat', enter: -1300,
    lens: { idle: 'web', bite: 'fang', wrap: 'silk', spit: 'melt', suck: 'filter' }, phases, progress, focus, spot, organs, draw, tick, gut: tube, colon: tube, DUO: .4, pot: 425, bubble: { x: -110, y: 372, d: [[-200, 520, 7], [-168, 460, 11]] },
    portrait(c, s) { draw(c, s); }, frame: [-20, 720, 1010], face(c, s) { c.fillStyle = '#4d9c9e'; c.fill(HEAD); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(HEAD); fangs(c, { meals: [], clock: 1 }); head(c, s); }, faceAt: [-250, 690, 250],
    mouth: { x: -405, y: 650 }, out: { x: 402, y: 744 }, pee: null, heart: [170, 540], liver: null, kidneys: [[250, 588]], bladder: [340, 700], limbs: [[-152, 706], [-46, 890], [96, 868], [258, 790], [258, 790], [-318, 872]], store: [258, 790], storeKey: 'silk', soak: { branch: () => { const q = sacs[rnd(sacs.length) | 0].at(rnd(.3, 1)); return q; } },
    voice() { Sound.tone(900, 1500, .07, 'triangle', .06); Sound.tone(1100, 1800, .07, 'triangle', .06, .12); Sound.tone(800, 1700, .1, 'triangle', .06, .24); },
    names: { bite: 'Spindeln biter och sprutar in gift', wrap: 'Bytet lindas in i silke', spit: 'Matsmältningsvätska pumpas in: maten smälter utanför kroppen', suck: 'Spindeln dricker soppan, håren silar bort bitar', pump: 'Sugmagen pumpar maten bakåt', branch: 'Mellantarmens blindsäckar tar upp näringen', malp: 'Avfall samlas i avföringssäcken' } };
})();
