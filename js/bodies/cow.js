// Kon, sedd från sin vänstra sida med huvudet åt vänster. En idisslare: fyra magar, och maten åker upp igen och tuggas om.
const Cow = (() => {
  const throat = new Tube([[-382, 520], [-368, 492], [-326, 500], [-285, 556], [-222, 598], [-140, 602], [-84, 610], [-46, 634]]);
  const loops = []; for (let i = 0; i < 7; i++) { const y = 838 - i * 22, a = i % 2 ? 290 : 214, b = i % 2 ? 214 : 290; loops.push([a, y], [lerp(a, b, .33), y - 3], [lerp(a, b, .67), y + 3], [b, y], [i % 2 ? 202 : 302, y - 11]); }
  const gut = new Tube([[180, 806], [198, 832], ...loops, [309, 688]]);
  const coil = []; for (let i = 0; i <= 20; i++) { const k = i / 20, a = .75 - k * 2.2 * TAU, r = lerp(56, 14, k); coil.push([250 + Math.cos(a) * r, 624 + Math.sin(a) * r]); }
  const colon = new Tube([[310, 688], [305, 676], ...coil, [268, 604], [300, 578], [354, 590]]); // Idisslare har en tjocktarm i spiral.
  const DUO = .1;
  const TORSO = new Path2D('M-225 545C-200 505-120 500-40 508C80 516 200 498 300 508C350 514 362 560 356 620C350 700 354 760 332 815C310 862 230 866 150 872C40 882-90 880-160 850C-225 820-262 740-258 660C-256 610-245 575-225 545Z');
  const NECK = 'M-318 440C-290 470-250 492-205 516L-238 740C-296 716-352 640-372 540Z';

  function phases(f) {
    if (f.liquid) return [['fly', .7], ['chew', 2.6], ['throat', 1.6], ['eso', 2], ['rumen', 4], ['omasum', 3.5], ['small', 6], ['kidney', 6], ['out', 3.5], ['grow', 4]];
    return [['fly', .7], ['chew', 3.6 * f.chew], ['throat', 1.6], ['eso', 2.2], ['rumen', 7 * f.stomach], ['cudup', 2.6], ['cudchew', 5.5], ['cuddown', 2.4], ['retic', 4.5], ['omasum', 4.5], ['abo', 5.5], ['small', 8.5], ['colon', 6.5], ['out', 4.2], ['grow', 4.6]];
  }
  function progress(m) {
    const { id, p } = m, liq = m.food.liquid, r = { vol: 0, rumen: 0, retic: 0, omasum: 0, abo: 0, gut: [0, 0], colon: [0, 0], fat: 1 };
    r.rumen = { eso: ease(span(p, .3, 1)), rumen: 1, cudup: 1 - .3 * p, cudchew: .7, cuddown: .7 + .3 * p, retic: 1 - p, omasum: liq ? 1 - p : 0 }[id] || 0;
    r.retic = { cudup: .9 * (1 - p), retic: Math.sin(p * Math.PI) }[id] || 0;
    r.omasum = { retic: span(p, .5, 1), omasum: 1 - p }[id] || 0;
    r.abo = { omasum: p, abo: 1 - .3 * p, small: .7 * (1 - span(p, 0, .3)) }[id] || 0;
    if (id === 'abo') r.gut = [0, DUO * span(p, .6, 1)];
    if (id === 'small') { r.gut = [span(p, .3, 1), DUO + (1 - DUO) * span(p, 0, .72)]; r.fat = liq ? 1 - .95 * p : 1 - .4 * p; if (!liq) r.colon = [0, .13 * span(p, .72, 1)]; }
    if (id === 'colon') r.colon = [.82 * ease(span(p, .25, 1)), .13 + .85 * ease(span(p, 0, .9))];
    if (id === 'out' && !liq) r.colon = [lerp(.82, 1, span(p, .05, .5)), 1];
    return r;
  }
  const M = [-330, 540, 1.5], focus = { fly: M, chew: M, throat: [-290, 550, 1.5], eso: [-170, 610, 1.4], rumen: [50, 650, 1.45], cudup: [-190, 600, 1.35], cudchew: M, cuddown: [-190, 600, 1.35], retic: [-50, 720, 1.6], omasum: [30, 770, 1.65], abo: [110, 780, 1.6], small: [220, 750, 1.6], colon: [260, 660, 1.6], kidney: [240, 650, 1.45], out: [300, 810, 1.25], grow: [0, 700, 1] };
  function spot(m) {
    const { id, p } = m, r = progress(m); if (id === 'throat') return throat.at(p * .3); if (id === 'eso') return throat.at(lerp(.3, 1, p)); if (id === 'cudup') return throat.at(1 - p); if (id === 'cuddown') return throat.at(p);
    if (id === 'small') return gut.at(r.gut[1]); if (id === 'colon') return colon.at(r.colon[1]);
    const q = { fly: [-382, 520], chew: [-382, 520], cudchew: [-382, 520], rumen: [70, 640], retic: [-75, 725], omasum: [12, 785], abo: [120, 800], kidney: [215, 548] }[id] || [412, 1010]; return { x: q[0], y: q[1] };
  }
  const organs = [
    { id: 'heart', x: -185, y: 738, r: 34 }, { id: 'mouth', x: -382, y: 510, r: 52, lens: 'cudchew' }, { id: 'brain', x: -372, y: 392, r: 32 }, { id: 'rumen', x: 62, y: 632, r: 100, lens: 'rumen' }, { id: 'retic', x: -75, y: 725, r: 46, lens: 'retic' },
    { id: 'omasum', x: 12, y: 785, r: 38, lens: 'omasum' }, { id: 'abo', x: 122, y: 800, r: 52, lens: 'abo' }, { id: 'small', x: 252, y: 772, r: 62, lens: 'small' }, { id: 'colon', x: 250, y: 624, r: 60, lens: 'colon' },
    { id: 'bladder', x: 326, y: 726, r: 20, lens: 'kidney' }, { id: 'lung', x: -170, y: 620, r: 60 }, { id: 'udder', x: 188, y: 905, r: 46 },
  ];

  function tick(s, dt) { // Mjuka nivåer i de fyra magarna. Våmmen är aldrig helt tom.
    s.lv ||= { rumen: .3, retic: .15, omasum: .12, abo: .12 }; s.milk ??= .25; const w = { rumen: .3, retic: .15, omasum: .12, abo: .12 };
    for (const m of s.meals) { const r = progress(m); for (const k in w) w[k] = Math.min(1, w[k] + r[k] * .62); if (r.rumen) s.soup = m.food.liquid ? s.soup : m.food.mash; }
    for (const k in w) s.lv[k] = lerp(s.lv[k], w[k], 1 - Math.exp(-4 * dt));
  }
  // Ett genomskuret organ: vägg, soppa och bitar.
  function vat(c, P, wall, back, level, y0, y1, col, t, inside) {
    c.fillStyle = back; c.fill(P); c.save(); c.clip(P); const top = lerp(y1, y0, level); c.beginPath(); c.moveTo(-200, 900); for (let x = -200; x <= 240; x += 11) c.lineTo(x, top + Math.sin(x * .06 + t * 2.6) * 3.5); c.lineTo(240, 900); c.fillStyle = col; c.fill(); inside(top); c.restore(); shape(c, P, 0, 14, INK); shape(c, P, 0, 8, wall);
  }
  const RUMEN = new Path2D('M-52 596C-46 540 20 526 80 530C150 534 190 570 188 634C186 700 150 734 90 738C60 740 44 728 24 734C-20 742-58 700-52 596Z'), RETIC = new Path2D('M-46 684C-28 700-26 752-58 768C-94 782-124 752-120 716C-116 684-74 668-46 684Z');
  const ABO = new Path2D('M42 780C70 748 130 752 162 770C182 782 196 796 190 812C182 822 168 812 156 822C124 850 70 850 46 822C36 808 34 792 42 780Z');

  function head(c, s) {
    const t = s.clock, cx = -372; at(c, 0, 0, 1, 0, () => {
      for (const q of [-1, 1]) { shape(c, `M${cx + q * 40} 372C${cx + q * 66} 366 ${cx + q * 78} 344 ${cx + q * 70} 318C${cx + q * 96} 346 ${cx + q * 88} 388 ${cx + q * 50} 396Z`, '#d9a441', 5); at(c, cx + q * 66, 418, [q, 1], Math.sin(t * 1.7 + q) * .1, () => { shape(c, 'M0-10C24-34 62-26 74-4C56 18 22 22 0 12Z', '#3a4a52', 5); shape(c, 'M12-6C28-18 48-14 58-3C44 8 26 10 12 6Z', '#f3a59b', 0); }); }
      const H = new Path2D(`M${cx} 350C${cx + 58} 350 ${cx + 80} 392 ${cx + 74} 440C${cx + 70} 480 ${cx + 56} 520 ${cx} 524C${cx - 56} 520 ${cx - 70} 480 ${cx - 74} 440C${cx - 80} 392 ${cx - 58} 350 ${cx} 350Z`);
      c.globalAlpha = .86; c.fillStyle = '#4d9c9e'; c.fill(H); c.globalAlpha = 1; c.save(); c.clip(H); oval(c, cx + 46, 428, 44, 50, '#3a4a52'); c.restore();
      about(c, cx, 384, pulse(s, 'brain'), () => { glow(c, cx, 384, 52, s.energy * .7); shape(c, `M${cx} 366C${cx - 12} 358 ${cx - 32} 364 ${cx - 34} 380C${cx - 38} 398 ${cx - 14} 406 ${cx} 398C${cx + 14} 406 ${cx + 38} 398 ${cx + 34} 380C${cx + 32} 364 ${cx + 12} 358 ${cx} 366Z`, '#f7a3ac', 3.5); line(c, [[cx, 368], [cx, 396]], 3, '#c8616f'); });
      const blink = (t % 3.9) < .13 || s.squint ? .1 : 1; for (const q of [-1, 1]) { const x = cx + q * 36, y = 436; oval(c, x, y, 21, 23 * blink, '#fff', 5); if (blink === 1) { const a = Math.atan2(s.look.y - y, s.look.x - x), k = Math.min(7, Math.hypot(s.look.x - x, s.look.y - y) / 14); dot(c, x + Math.cos(a) * k, y + Math.sin(a) * k, 12, INK); dot(c, x + Math.cos(a) * k - 4, y + Math.sin(a) * k - 5, 4.5, '#fff'); } for (const e of [8, 18]) line(c, [[x + q * e, y - 20 * blink + (e - 8) * .5], [x + q * (e + 7), y - 30 * blink]], 4, INK); }
      c.strokeStyle = INK; c.lineWidth = 7; c.stroke(H); line(c, [[cx - 58, 400], [cx - 46, 374], [cx - 30, 364]], 8, 'rgba(255,255,255,.75)');
      // Mule och mun. Vid idissling maler käken i sidled.
      const g = s.grind || 0, jx = Math.sin(t * 4.5) * 15 * g, o = clamp(s.mouth), jy = o * 26 + Math.abs(Math.cos(t * 4.5)) * 7 * g;
      about(c, -382, 510, pulse(s, 'mouth'), () => {
        oval(c, -382 + jx, 524 + jy, 50, 28, '#e58f8c', 5); oval(c, -382 + jx * .7, 520 + jy * .6, 42, 14 + jy * .5, '#5a1f2d');
        for (const m of s.meals) if (['chew', 'cudchew'].includes(m.id) && (m.bites || m.id === 'cudchew')) for (let i = 0; i < 10; i++) dot(c, -382 + jx * .6 + (hash(i) - .5) * 58, 522 + jy * .7 + hash(i + 5) * 8, 6 - m.p * 2.5, i % 3 ? m.food.flesh : m.food.skin);
        if (o > .15) for (let i = -2; i < 3; i++) box(c, -382 + jx + i * 11 - 5, 528 + jy, 10, 11, 3, '#fff', 2);
        oval(c, -382, 496, 68, 33, '#f7b3ab', 6); for (const q of [-1, 1]) oval(c, -382 + q * 28, 488, 8, 11, '#a34f5a', 0, q * .3); c.beginPath(); c.moveTo(-424, 508); c.quadraticCurveTo(-382, 526 + s.smile * 5, -340, 508); c.strokeStyle = '#a34f5a'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); oval(c, -410, 480, 9, 5, 'rgba(255,255,255,.6)', 0, -.4);
      });
    });
  }
  const hoof = (c, x) => shape(c, `M${x - 22} 1030L${x + 20} 1030L${x + 28} 1060L${x - 32} 1060Z`, '#3a4a52', 6);

  function draw(c, s) {
    const t = s.clock, e = s.energy, breath = 1 + Math.sin(t * 1.4) * .025, L = s.lv, soup = s.soup || '#93a03e'; if (!L) tick(s, 0);
    const lv = s.lv, out = s.meals.some(m => m.id === 'out' && m.p < .75), wag = Math.sin(t * 2.4) * 22;
    // Svans, borta benen
    const T = out ? [[350, 534], [392, 496], [424, 454]] : [[350, 534], [388, 610], [382 + wag, 706]]; const tail = new Tube(T); tail.draw(c, 19, INK); tail.draw(c, 11, '#8fd3d0'); oval(c, T[2][0], T[2][1] + (out ? -8 : 14), 15, 26, '#3a4a52', 5, out ? .7 : -wag * .01);
    for (const x of [-104, 236]) { limb(c, [x, 840], [x + 4, 940], [x, 1024], 30, e); hoof(c, x); } c.fillStyle = 'rgba(28,42,49,.22)'; c.fillRect(-126, 868, 44, 160); c.fillRect(214, 868, 44, 160);
    // Juver, som fylls med mjölk
    about(c, 188, 890, pulse(s, 'udder'), () => { const U = new Path2D('M128 850C116 906 146 932 188 932C230 932 258 906 248 850Z'); for (const x of [156, 188, 220]) box(c, x - 8, 918, 16, 30, 8, '#f3a59b', 4.5); c.fillStyle = '#f9cfc8'; c.fill(U); c.save(); c.clip(U); c.fillStyle = '#fffdf6'; c.fillRect(110, lerp(934, 862, clamp(s.milk ?? .25)), 160, 90); c.restore(); shape(c, U, 0, 5); });
    c.globalAlpha = .9; shape(c, NECK, '#4d9c9e', 7); c.globalAlpha = 1;
    const g = c.createLinearGradient(-200, 500, 250, 880); g.addColorStop(0, 'rgba(66,146,150,.88)'); g.addColorStop(1, 'rgba(24,84,98,.94)'); c.fillStyle = g; c.fill(TORSO);
    c.save(); c.clip(TORSO);
    // Skelett
    for (let i = 0; i < 24; i++) box(c, -222 + i * 25, 514 + Math.sin(i * .5) * 3, 19, 15, 5, 'rgba(190,222,220,.5)'); for (let i = 0; i < 9; i++) shape(c, `M${-196 + i * 32} 530C${-230 + i * 34} 620 ${-226 + i * 34} 740 ${-176 + i * 30} 846`, 0, 8, 'rgba(190,222,220,.3)'); shape(c, 'M284 530C330 540 340 600 316 640C296 610 270 570 284 530Z', 'rgba(190,222,220,.18)', 7, 'rgba(190,222,220,.36)');
    const vein = (d, col) => shape(c, d, 0, 5, col); vein('M-180 710C-120 560 60 520 220 536C300 546 330 640 300 860M-190 760C-190 820-170 840-170 870M-200 710C-250 620-320 520-360 420', 'rgba(232,80,76,.8)'); vein('M-172 726C-130 690-110 660-90 650M-90 660C0 760 160 700 240 760M-170 740C-20 870 100 860 180 870', 'rgba(92,140,226,.8)');
    // Lunga, lever, hjärta, njure
    about(c, -170, 620, breath * pulse(s, 'lung'), () => { shape(c, 'M-226 556C-180 530-112 538-96 566C-92 610-116 660-146 690C-186 700-236 690-240 650C-244 610-240 580-226 556Z', '#f4a4a4'); shape(c, 'M-206 580C-180 590-160 610-156 640M-176 590C-150 586-130 590-116 600', 0, 4, '#c96a74'); });
    shape(c, 'M-112 590C-84 580-52 600-48 640C-50 680-76 700-104 690C-124 664-126 620-112 590Z', '#a5423c'); oval(c, -92, 690, 9, 13, '#8fbf3a', 3.5);
    glow(c, 215, 548, 44, (s.kidney || 0) * .8, '120,220,255'); shape(c, 'M190 546C192 526 240 524 244 546C246 566 228 568 218 558C208 566 188 566 190 546Z', '#b0413e'); shape(c, 'M232 560C270 580 330 640 326 712', 0, 7, INK); shape(c, 'M232 560C270 580 330 640 326 712', 0, 4, '#f2dc7a');
    // Tarmar
    about(c, 252, 772, pulse(s, 'small'), () => pipe(c, gut, 13, '#f3a59b', '#ffd0c6')); about(c, 250, 624, pulse(s, 'colon'), () => pipe(c, colon, 14, '#d98478', '#f0b3a6'));
    for (const m of s.meals) { const r = progress(m), f = m.food, sm = m.id === 'small' ? m.p : m.id === 'abo' ? 0 : 1;
      if (r.gut[1] > r.gut[0]) { gut.fill(c, r.gut[0], r.gut[1], 6 * lerp(.35, 1, r.fat), f.liquid ? '#5cc8f2' : mix(mix(f.mash, '#b9a24e', .4), f.poop, sm * .6), t); if (!f.liquid) for (let i = 0; i < 20; i++) { const q = gut.at(lerp(r.gut[0], r.gut[1], hash(i + 5))), k = f.bits[i % f.bits.length]; if (k === 'fib' || hash(i + 70) > sm) dot(c, q.x + Math.sin(t * 4 + i) * 2, q.y + Math.cos(t * 4 + i) * 2, 2.2, NUT[k]); } }
      if (r.colon[1] > r.colon[0]) colon.fill(c, r.colon[0], r.colon[1], 6.5, mix(mix('#a88a3e', f.poop, .5), f.poop, m.p), t * .5, .16); }
    // Bladmage och löpmage med gångarna emellan
    line(c, [[-52, 756], [-14, 776]], 25, INK); line(c, [[-52, 756], [-14, 776]], 17, '#f0a49b'); line(c, [[38, 796], [58, 800]], 25, INK); line(c, [[38, 796], [58, 800]], 17, '#f0a49b');
    about(c, 122, 800, pulse(s, 'abo'), () => vat(c, ABO, '#f08d8d', '#8f3240', lv.abo, 762, 846, mix('#d9d25c', soup, .45), t, top => { for (let i = 0; i < 9; i++) { const k = (t * .6 + hash(i)) % 1; dot(c, 56 + hash(i + 4) * 116, lerp(842, top, k), 2 + hash(i) * 3, 'rgba(255,255,220,.7)'); } }));
    about(c, 12, 785, pulse(s, 'omasum'), () => { const O = new Path2D(); O.arc(12, 785, 34, 0, TAU); vat(c, O, '#e98a86', '#a9525a', lv.omasum, 752, 818, mix(soup, '#6f6a34', .2), t, () => { for (let i = -3; i < 4; i++) line(c, [[12 + i * 9, 752], [12 + i * 9 + Math.sin(t * 2 + i) * 3, i % 2 ? 800 : 810]], 4, '#f7bdb5'); }); });
    // Våm: stor jästank
    about(c, 62, 632, pulse(s, 'rumen') * (1 + Math.sin(t * 1.1) * .012), () => vat(c, RUMEN, '#e98f7e', '#6d3040', lv.rumen, 552, 736, mix('#7f8f3a', soup, .35), t, top => {
      for (const m of s.meals) { const r = progress(m); if (r.rumen && !m.food.liquid) for (let i = 0; i < 20 * r.rumen; i++) { const x = -40 + hash(i) * 214, y = lerp(top, 728, hash(i + 11) * .75) + Math.sin(t * 1.5 + i) * 6, a = hash(i + 3) * 3 + Math.sin(t + i) * .4, l = m.id === 'retic' ? 4 : 10; line(c, [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 6, i % 3 ? m.food.flesh : m.food.skin); } }
      for (let i = 0; i < 15; i++) { const k = (t * .4 + hash(i + 30)) % 1; dot(c, -36 + hash(i + 8) * 206, lerp(730, top - 14, k), 2 + k * 5, 'rgba(220,245,150,.7)'); } ['#7ad0c4', '#ffb14a', '#f58fb4', '#b9a4ff'].forEach((q, i) => { const x = 60 + Math.sin(t * .6 + i * 1.7) * 90, y = 690 + Math.cos(t * .8 + i * 2) * 26; box(c, x - 9, y - 5, 18, 10, 5, q, 2.5); dot(c, x - 3, y - 1, 1.8, INK); dot(c, x + 3, y - 1, 1.8, INK); });
    }));
    // Nätmage med bikakemönster
    about(c, -75, 725, pulse(s, 'retic'), () => vat(c, RETIC, '#e98a86', '#7d2f40', lv.retic, 686, 770, mix(soup, '#7f8f3a', .3), t, () => { c.beginPath(); for (let r = -3; r < 4; r++) for (let q = -3; q < 4; q++) { const x = -74 + q * 20 + (r & 1) * 10, y = 725 + r * 17; for (let i = 0; i <= 6; i++) { const X = x + Math.sin(i * TAU / 6) * 10, Y = y + Math.cos(i * TAU / 6) * 10; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } } c.strokeStyle = 'rgba(247,189,181,.75)'; c.lineWidth = 2.5; c.stroke(); }));
    const beat = Math.pow(Math.abs(Math.sin(t * 2.1)), 8); glow(c, -185, 736, 90, .15 + e * .75); about(c, -185, 738, (1 + beat * .13) * pulse(s, 'heart'), () => { shape(c, 'M-185 774C-222 746-220 712-200 710C-191 710-187 716-185 722C-181 714-173 710-165 712C-146 716-148 746-185 774Z', '#e8403f', 5); eyeShine(c, -200, 726, 5, 8, .4); });
    about(c, 326, 726, pulse(s, 'bladder'), () => { const B = new Path2D('M326 704C346 706 346 734 334 744C322 750 308 742 308 726C308 712 316 704 326 704Z'); c.fillStyle = '#f6d9c8'; c.fill(B); c.save(); c.clip(B); c.fillStyle = s.pee; c.fillRect(300, lerp(748, 706, clamp(s.bladder)), 50, 50); c.restore(); shape(c, B, 0, 3.5); });
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 8; c.stroke(TORSO); shape(c, 'M-196 534C-160 516-90 514-40 520', 0, 11, 'rgba(255,255,255,.65)'); shape(c, 'M334 760C330 800 314 830 280 842', 0, 8, 'rgba(255,255,255,.35)');
    // Matstrupe med matklumpar: ner, upp och ner igen
    pipe(c, throat, 15, '#f29a94'); for (const m of s.meals) { const { id, p } = m; let h = null; if (id === 'throat') h = [p * .3]; else if (id === 'eso') h = [0, 1, 2].map(i => lerp(.3, 1.35, p) - i * .17); else if (id === 'cudup') h = [1 - p]; else if (id === 'cuddown') h = [0, 1].map(i => p * 1.2 - i * .2); if (h) for (const u of h) { if (u < 0 || u > 1) continue; const q = throat.at(u); if (m.food.liquid) nut(c, 'water', q.x, q.y, 10); else { oval(c, q.x, q.y, 17, 12, INK, 0, q.a); oval(c, q.x, q.y, 14, 9, m.food.mash, 0, q.a); dot(c, q.x - 3, q.y - 2, 3, m.food.skin); } } }
    for (const [x, q] of [[-176, 1], [286, 1]]) { limb(c, [x, 836], [x + 4, 940], [x, 1024], 36, e); hoof(c, x); dot(c, x, 832, 24, '#d9a441', 5); dot(c, x, 832, 8, '#8a6424', 3); }
    for (const [x, y] of [[-206, 556], [318, 540], [316, 820]]) dot(c, x, y, 7, '#d9a441', 3);
    line(c, [[-338, 560], [-240, 474]], 25, INK); line(c, [[-338, 560], [-240, 474]], 15, '#e4574f'); at(c, -318, 566, 1, Math.sin(t * 2.4) * .12, () => { shape(c, 'M-15 4L15 4L24 40L-24 40Z', '#ffcf4a', 5); dot(c, 0, 46, 7, '#d9a441', 4); });
    head(c, s);
  }
  return { id: 'cow', name: 'Ko-robot', wide: true, foods: ['grass', 'hay', 'clover', 'dandelion', 'oats', 'corn', 'carrot', 'beet', 'apple', 'water'], oral: ['fly', 'chew', 'throat', 'eso', 'cudup', 'cudchew', 'cuddown'], lens: { chew: 'graze', cudchew: 'cud', cudup: 'up', cuddown: 'eso' },
    phases, progress, focus, spot, organs, draw, tick, gut, colon, DUO, pot: 412, bubble: { x: -215, y: 318, d: [[-284, 372, 6], [-262, 352, 10]] }, portrait: draw, frame: [-15, 690, 1010], face: head, faceAt: [-372, 425, 255],
    mouth: { x: -382, y: 540 }, out: { x: 362, y: 590 }, pee: { x: 352, y: 650, cx: 396, cy: 680 }, heart: [-185, 738], liver: [-86, 640], kidneys: [[215, 546]], bladder: [326, 726], limbs: [[-372, 384], [-176, 980], [286, 980], [188, 900], [188, 900]], udder: [188, 900],
    names: { rumen: 'Våmmen: mikrober bryter ner gräset', cudup: 'Idissling: maten åker upp igen', cudchew: 'Kon tuggar om maten', cuddown: 'Sväljer igen', retic: 'Nätmagen silar maten', omasum: 'Bladmagen suger ur vattnet', abo: 'Löpmagen: magsyra, som vår mage' } };
})();
