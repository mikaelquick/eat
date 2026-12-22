// Närbilderna i luppen. Varje bild ritas i en cirkel med radie 100. p = hur långt fasen kommit, 0..1.
const Lens = (() => {
  const bg = (c, col) => { c.fillStyle = col; c.fillRect(-105, -105, 210, 210); };
  // Enzym: en liten tuggare som klipper upp maten.
  function muncher(c, x, y, r, t, col, dir = 0) {
    const a = .12 + Math.abs(Math.sin(t * 7)) * .55; at(c, x, y, 1, dir, () => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a, TAU - a); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); dot(c, 0, -r * .5, r * .22, '#fff', 1.5); dot(c, r * .06, -r * .5, r * .1, INK); });
  }
  function bug(c, x, y, r, col, t) { at(c, x, y, 1, Math.sin(t * 2) * .3, () => { for (let i = -1; i < 2; i++) line(c, [[i * r * .7, r * .5], [i * r * .8 + Math.sin(t * 8 + i) * 3, r]], 2.5, INK); box(c, -r * 1.3, -r * .65, r * 2.6, r * 1.3, r * .65, col, 3); for (const q of [-1, 1]) { dot(c, q * r * .4, -r * .12, r * .26, '#fff', 1.5); dot(c, q * r * .4 + Math.sin(t) * 1.5, -r * .1, r * .12, INK); } c.beginPath(); c.arc(0, r * .15, r * .22, 0, Math.PI); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }); }
  const chunk = (c, f, i, x, y, r) => { if (r < 1) return; at(c, x, y, 1, i * 1.7, () => { c.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, q = r * (.78 + hash(i * 7 + k) * .4); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = i % 3 ? f.flesh : f.skin; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.min(3, r * .3); c.lineJoin = 'round'; c.stroke(); }); };

  const chew = (c, t, p, f) => {
    bg(c, '#b8475a'); oval(c, 0, 96, 92, 44, '#ee7480', 4); line(c, [[0, 66], [0, 96]], 4, '#c9505f');
    const jaw = f.liquid ? 26 : 8 + Math.abs(Math.sin(t * 6)) * 30;
    if (f.liquid) { c.beginPath(); c.moveTo(-110, 110); for (let x = -110; x <= 110; x += 10) c.lineTo(x, 20 + Math.sin(x * .06 + t * 5) * 8); c.lineTo(110, 110); c.fillStyle = '#5cc8f2'; c.fill(); for (let i = 0; i < 6; i++) nut(c, 'water', hash(i) * 160 - 80, 40 + hash(i + 4) * 40, 8); }
    else { const n = 3 + Math.floor(p * 26); for (let i = 0; i < n; i++) chunk(c, f, i, (hash(i) - .5) * 135 + Math.sin(t * 6 + i) * 3, 12 + (hash(i + 30) - .5) * jaw * 1.3 + Math.sin(t * 12 + i) * 2, lerp(27, 6, p) * (.7 + hash(i + 9) * .5)); }
    for (let i = 0; i < 6; i++) { const k = (t * .7 + hash(i)) % 1; nut(c, 'water', -84 + i * 34, -100 + k * 120, 5); } // saliv
    for (let i = -3; i < 4; i++) { box(c, i * 31 - 15, -96, 30, 84 - jaw * .5, 10, '#fffdf4', 4); box(c, i * 31 - 15, 34 + jaw * .5, 30, 70, 10, '#f4ecd8', 4); }
  };
  const throat = (c, t, p, f) => { // Från sidan: struplocket stänger luftvägen när maten åker förbi.
    bg(c, '#e98a86'); const cover = ease(span(p, .12, .34)) * (1 - ease(span(p, .8, 1)));
    shape(c, 'M-110-70C-40-92 40-96 66-50C80-10 74 50 72 120L26 120C28 60 30 30 14 8C-4 0-14 20-14 40L-14 120L-62 120L-62 20C-62-10-90-20-110-24Z', '#7d2c3d', 5);
    for (let i = 0; i < 6; i++) box(c, -72, 34 + i * 16, 10, 11, 4, '#d6eef0', 3);
    for (let i = 0; i < 7; i++) { const k = (t * .55 + i / 7) % 1; if (cover < .5) dot(c, -38 + Math.sin(k * 8 + i) * 9, lerp(100, -10, k), 5, 'rgba(210,244,255,.85)'); }
    const B = new Tube([[-90, -52], [-20, -58], [38, -34], [50, 20], [48, 115]]).at(p); 
    if (f.liquid) for (let i = 0; i < 4; i++) nut(c, 'water', B.x + i * 9 - 14, B.y + (i % 2) * 12 - 6, 12); else { oval(c, B.x, B.y, 28, 22, f.mash, 4, B.a); [0, 1, 2, 4].forEach(i => chunk(c, f, i, B.x + hash(i) * 28 - 14, B.y + hash(i + 3) * 20 - 10, 5)); }
    at(c, 14, 10, 1, lerp(-1.15, -.02, cover), () => shape(c, 'M4 8C-10-14-60-16-80 0C-62 12-20 14 4 8Z', '#ffc2a8', 5));
  };
  const eso = (c, t, p, f) => { // Muskelvågen kramar maten nedåt.
    bg(c, '#c25b66'); const by = lerp(-135, 135, (p * 3) % 1), W = y => 30 + 17 * Math.exp(-(((y - by) / 30) ** 2)) - 24 * Math.exp(-(((y - by + 52) / 24) ** 2));
    for (let y = -100; y < 105; y += 17) for (const q of [-1, 1]) box(c, q > 0 ? W(y) + 10 : -W(y) - 58, y, 48, 12, 6, Math.abs(y - by + 52) < 26 ? '#ffb09a' : '#dd7a7c', 3);
    c.beginPath(); for (let y = -110; y <= 110; y += 5) c.lineTo(-W(y), y); for (let y = 110; y >= -110; y -= 5) c.lineTo(W(y), y); c.closePath(); c.fillStyle = '#7d2c3d'; c.fill(); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#f7a9a2'; c.lineWidth = 6; c.stroke();
    if (f.liquid) [[0, -16], [-14, 6], [13, 8], [0, 26]].forEach(([x, y]) => nut(c, 'water', x, by + y, 13)); else { oval(c, 0, by, 34, 38, f.mash, 4); for (let i = 0; i < 9; i++) chunk(c, f, i, hash(i) * 44 - 22, by + hash(i + 8) * 50 - 25, 6); }
  };
  const stomach = (c, t, p, f) => { // Magsyra och enzymer gör maten till soppa.
    bg(c, '#8f3240'); const end = f.liquid ? '#8fdcf5' : mix(f.mash, '#d9b25a', .4);
    c.beginPath(); c.moveTo(-110, 110); for (let x = -110; x <= 110; x += 8) c.lineTo(x, -42 + Math.sin(x * .05 + t * 3) * 9 + Math.sin(x * .11 - t * 4) * 5); c.lineTo(110, 110); c.fillStyle = mix('#cfd84f', end, p); c.fill();
    if (!f.liquid) for (let i = 0; i < 16; i++) { const a = t * (.5 + hash(i) * .5) + i * 2.4; chunk(c, f, i, Math.cos(a) * (18 + hash(i + 5) * 62), 28 + Math.sin(a) * 42, (7 + hash(i + 8) * 15) * (1 - p * .85)); }
    for (let i = 0; i < 12; i++) { const k = (t * .6 + hash(i)) % 1; dot(c, hash(i + 2) * 180 - 90, lerp(100, -40, k), 3 + hash(i + 4) * 6, 'rgba(255,255,225,.55)', 1.5); }
    for (let i = 0; i < 8; i++) { const k = (t * .8 + hash(i + 50)) % 1; dot(c, -86 + i * 25, lerp(-82, -36, k), 5, '#e4ee62', 2); } // syra droppar från väggen
    if (!f.liquid) for (let i = 0; i < 3; i++) muncher(c, Math.sin(t * .8 + i * 2.1) * 62, 20 + Math.cos(t * 1.1 + i * 2) * 36, 13, t + i, '#6fd0c8', Math.cos(t * .8 + i * 2.1) > 0 ? 0 : Math.PI);
    c.beginPath(); c.moveTo(-110, -110); for (let x = -110; x <= 110; x += 6) c.lineTo(x, -80 + Math.sin(x * .16 + t * 1.5) * 9); c.lineTo(110, -110); c.closePath(); c.fillStyle = '#f08d8d'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  };
  const duo = (c, t, p, f) => { // Galla delar fettet, enzymer klipper kedjorna.
    bg(c, '#f0a79c'); shape(c, 'M-110-34C-60-44 60-24 110-34L110 74C50 64-50 84-110 74Z', mix(f.liquid ? '#8fdcf5' : mix(f.mash, '#d9b25a', .4), '#c9b94c', p * .7), 5);
    shape(c, 'M-62-110L-62-36L-34-36L-34-110Z', '#9ec53a', 5); shape(c, 'M30-110L30-34L56-34L56-110Z', '#ffe9b0', 5);
    for (let i = 0; i < 7; i++) { const k = (t * .7 + i / 7) % 1; dot(c, -48 + Math.sin(i * 5) * 16 * k, lerp(-90, 30, k), 7 * (1 - k * .5), '#8fbf3a', 2); dot(c, 43 + Math.sin(i * 7) * 14 * k, lerp(-90, 20, k), 6 * (1 - k * .5), '#fff6d8', 2); }
    const fat = f.mix.fat || 0; if (fat) { const n = Math.round(lerp(2, 20, ease(p))), r = lerp(15, 5, ease(p)) * (.75 + fat / 14); for (let i = 0; i < n; i++) dot(c, -58 + Math.sin(i * 2.4 + t * .4) * (12 + p * 26), 22 + Math.cos(i * 3.1 + t * .6) * (12 + p * 26), r, NUT.fat, 2.5); }
    const kinds = f.solid.filter(k => k === 'carb' || k === 'prot'); if (kinds.length) for (let r = 0; r < 3; r++) { const cut = Math.floor(p * 7 + r * .4), y0 = -8 + r * 27; for (let i = 0; i < 7; i++) { const loose = i < cut, x = -26 + i * 17 + (loose ? Math.sin(t * 2 + i * 3 + r) * 7 : 0), y = y0 + (loose ? Math.cos(t * 2 + i * 5 + r) * 9 : Math.sin(t * 3 + i) * 2); if (!loose && i < 6) line(c, [[x, y], [x + 17, y0 + Math.sin(t * 3 + i + 1) * 2]], 4, INK); nut(c, kinds[r % kinds.length], x, y, 8); } if (cut < 7) muncher(c, -40 + cut * 17, y0, 12, t + r, ['#6fd0c8', '#ffa9c6', '#b9a4ff'][r]); }
    if (f.liquid) for (let i = 0; i < 9; i++) nut(c, 'water', ((hash(i) * 220 + t * 34) % 220) - 110, -4 + hash(i + 4) * 54, 9);
  };
  const small = (c, t, p, f) => { // Tarmluddet suger upp näringen till blodet.
    bg(c, f.liquid ? '#bfeaf8' : '#f6d58e'); c.fillStyle = '#d96f73'; c.fillRect(-110, 72, 220, 40);
    const tips = [-84, -42, 0, 42, 84];
    line(c, [[-110, 92], [110, 92]], 15, INK); line(c, [[-110, 92], [110, 92]], 9, '#e8403f');
    for (const x of tips) { const w = Math.sin(t * 1.8 + x) * 5; shape(c, new Path2D(`M${x - 16} 80C${x - 17} 30 ${x - 16 + w} -16 ${x + w} -18C${x + 16 + w} -16 ${x + 17} 30 ${x + 16} 80`), '#f4a09a', 4); shape(c, new Path2D(`M${x - 6} 88C${x - 7} 30 ${x - 6 + w} 0 ${x + w} -2`), 0, 4, '#e8403f'); shape(c, new Path2D(`M${x + 6} 88C${x + 7} 30 ${x + 6 + w} 0 ${x + w} -2`), 0, 4, '#5c8ce2'); }
    for (let i = 0; i < 20; i++) { const k = (t * .16 + hash(i)) % 1, b = f.bits[i % f.bits.length], x0 = hash(i + 3) * 70, y = -88 + hash(i + 6) * 50;
      if (b === 'fib') { nut(c, b, lerp(-120, 120, k), y + Math.sin(t * 2 + i) * 5, 8, Math.sin(t + i) * .5); continue; }
      const T = tips[i % 5], a = span(k, 0, .5), d = span(k, .5, .75), v = span(k, .75, 1); if (hash(i + 90) < p * .5) continue;
      nut(c, b, lerp(lerp(T - 90 - x0, T, ease(a)), 125, v), lerp(lerp(y, -12, a * a), 92, ease(d)), lerp(8, 5.5, d), t + i); }
  };
  const colon = (c, t, p, f) => { // Vattnet sugs ut, snälla bakterier äter fibrerna.
    bg(c, '#d98478'); shape(c, 'M-110-62C-80-84-50-84-30-64C-10-84 30-84 50-64C70-84 95-80 110-66L110 74C90 92 60 92 44 74C20 92-14 92-32 74C-54 92-84 92-110 76Z', '#8a3f45', 6);
    const h = lerp(60, 36, p); c.beginPath(); for (let i = 0; i <= 22; i++) c.lineTo(-110 + i * 10, 18 - h + Math.sin(i * 1.1 + t) * lerp(4, 8, p)); for (let i = 22; i >= 0; i--) c.lineTo(-110 + i * 10, 14 + h + Math.sin(i * 1.3 - t) * lerp(3, 7, p)); c.closePath(); c.fillStyle = mix('#c0a04a', f.poop, .2 + p * .8); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 12; i++) if (hash(i + 4) > p * .7) nut(c, 'fib', hash(i) * 180 - 90, 14 + (hash(i + 8) - .5) * h * 1.4, 7, i);
    if (f.kernels) for (let i = 0; i < 6; i++) oval(c, hash(i + 60) * 160 - 80, 14 + (hash(i + 63) - .5) * h, 11, 8, '#ffd23f', 3, i);
    for (let i = 0; i < 10; i++) { const k = (t * .45 + hash(i)) % 1, q = i % 2 ? 1 : -1; if (hash(i + 20) > p * .8) nut(c, 'water', hash(i + 11) * 180 - 90, 14 + q * lerp(h * .5, 100, k), 8, q > 0 ? Math.PI : 0); }
    for (let i = 0; i < (f.gas ? 12 : 4); i++) { const k = (t * .4 + hash(i + 33)) % 1; dot(c, hash(i + 14) * 170 - 85, lerp(20, -72, k), 4 + k * (f.gas ? 11 : 6), 'rgba(200,240,130,.8)', 2); }
    ['#7ad0c4', '#ffb14a', '#f58fb4', '#a6dd62'].forEach((k, i) => bug(c, -66 + i * 44 + Math.sin(t * .9 + i * 2) * 14, 14 + Math.cos(t * 1.1 + i * 1.7) * h * .5, 14, k, t + i));
  };
  const kidney = (c, t, p, f, s) => { // Njuren silar blodet: rent blod tillbaka, kiss nedåt.
    bg(c, '#7c4a4a'); shape(c, 'M-20-88C50-104 84-50 78 6C74 66 20 98-24 84C-52 72-40 44-26 24C-14 6-14-10-28-28C-44-50-50-80-20-88Z', '#c4524d', 6); shape(c, 'M-4-62C40-70 58-34 54 4C50 40 20 66-4 60C-16 44 10 26 10 0C10-24-18-40-4-62Z', '#f2b29c', 4);
    line(c, [[-110, -24], [-20, -20], [24, -30]], 21, INK); line(c, [[-110, -24], [-20, -20], [24, -30]], 14, '#e8403f'); line(c, [[24, 14], [-20, 10], [-110, 14]], 21, INK); line(c, [[24, 14], [-20, 10], [-110, 14]], 14, '#5c8ce2');
    dot(c, 32, -8, 27, '#ffe3cf', 5); for (let i = 0; i < 9; i++) dot(c, 32 + Math.cos(i * .7 + t * .5) * 16, -8 + Math.sin(i * .7 + t * .5) * 16, 4, '#e8403f');
    const pee = s?.pee || '#ffe15a'; for (let i = 0; i < 8; i++) { const k = (t * .4 + i / 8) % 1; k < .5 ? nut(c, i % 3 ? 'water' : 'carb', lerp(-105, 24, k * 2), -24, 6) : dot(c, lerp(24, -105, (k - .5) * 2), 14, 5, '#ffd6d0', 2); }
    line(c, [[34, 18], [26, 56], [-6, 74], [-14, 110]], 23, INK); line(c, [[34, 18], [26, 56], [-6, 74], [-14, 110]], 15, '#fff3c8'); const U = new Tube([[34, 18], [26, 56], [-6, 74], [-14, 110]]); for (let i = 0; i < 5; i++) { const q = U.at((t * .5 + i / 5) % 1); dot(c, q.x, q.y, 6, pee, 2); }
  };
  const grow = (c, t, p, f) => { // Naturens kretslopp: bajs blir jord, jord blir växt.
    bg(c, '#bfe6df'); dot(c, 58, -62, 20, '#ffd23f', 4); c.fillStyle = '#6b4330'; c.fillRect(-110, 0, 220, 110); line(c, [[-110, 0], [110, 0]], 6, INK);
    const k = ease(p); if (f.liquid) for (let i = 0; i < 12; i++) nut(c, 'water', hash(i) * 180 - 90, lerp(-90, 80, (t * .4 + hash(i + 3)) % 1), 8);
    else { oval(c, 0, 58, 50 * (1 - k * .4), 24 * (1 - k * .5), mix(f.poop, '#6b4330', k), 4); for (let i = 0; i < 12; i++) nut(c, i % 2 && f.mix.fib ? 'fib' : 'vit', Math.cos(i * 2.4) * (30 + k * 45), 58 + Math.sin(i * 2.4) * (14 + k * 24), 5, i); }
    for (const [x, l] of [[-46, 52], [-18, 78], [16, 74], [44, 50]]) line(c, [[0, 2], [x * .4 * k, l * .5 * k], [x * k, l * k]], 5, '#f4e3bd');
    at(c, -62 + Math.sin(t) * 8, 34, 1, .2, () => { const w = []; for (let i = 0; i < 8; i++) w.push([i * 6, Math.sin(t * 5 + i) * 4]); line(c, w, 13, INK); line(c, w, 8, '#f58fa0'); dot(c, 42, w[7][1] - 2, 2, INK); });
    const H = -62 * k; line(c, [[0, 0], [Math.sin(t * 2) * 3, H]], 11, INK); line(c, [[0, 0], [Math.sin(t * 2) * 3, H]], 6, '#63a844'); if (k > .25) { leaf(c, 0, H, k * 1.1, -.5); leaf(c, 0, H, k * 1.1, -2.65, '#7cc254'); }
  };
  const idle = (c, t) => { // Tom mage som kurrar.
    bg(c, '#8f3240'); c.fillStyle = '#cfd84f'; c.beginPath(); c.moveTo(-110, 110); for (let x = -110; x <= 110; x += 10) c.lineTo(x, 62 + Math.sin(x * .06 + t * 2) * 4); c.lineTo(110, 110); c.fill();
    const g = Math.max(0, Math.sin(t * 1.4)) * 12; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 110, -110); for (let y = -110; y <= 110; y += 8) c.lineTo(q * (66 - g + Math.sin(y * .1 + t * 2) * 9), y); c.lineTo(q * 110, 110); c.closePath(); c.fillStyle = '#f08d8d'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); }
    muncher(c, Math.sin(t * .8) * 22, 40, 17, t * .4, '#6fd0c8', Math.cos(t * .8) > 0 ? 0 : Math.PI);
    for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; dot(c, i * 18 - 18, lerp(60, -50, k), 6 + k * 5, 0, 3); }
  };
  // ---- Kons egna närbilder
  const straws = (c, f, n, t, y0, y1, len, w = 7) => { for (let i = 0; i < n; i++) { const x = hash(i) * 200 - 100, y = lerp(y0, y1, hash(i + 30)) + Math.sin(t * 2 + i) * 4, a = hash(i + 60) * 3 + Math.sin(t + i) * .3, l = len * (.6 + hash(i + 12) * .7); line(c, [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]], w + 4, INK); line(c, [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]], w, i % 3 ? f.flesh : f.skin); } };
  const graze = (c, t, p, f) => { // Kon har inga framtänder uppe, bara en hård platta. Tungan drar in maten.
    if (f.liquid) return chew(c, t, p, f); const j = Math.abs(Math.sin(t * 5)) * 22; bg(c, '#8f3a4c'); shape(c, 'M-110-110L110-110L110-44C60-24-60-24-110-44Z', '#f2aeb0', 5); line(c, [[-90, -58], [-30, -50], [40, -50], [90, -58]], 5, '#d98a92');
    straws(c, f, 13, t * 2, -16, 30, 27); const w = Math.sin(t * 5) * 18; shape(c, new Path2D(`M110 88C40 92-30 ${70 + w}-66 ${34 + w}C-88 ${6 + w}-70-22-46-12C-36-2-46 12-34 24C0 50 60 46 110 44Z`), '#ee7480', 5);
    for (let i = -3; i < 4; i++) box(c, i * 30 - 14, 60 + j * .4, 28, 60, 9, '#fffdf4', 4); for (let i = 0; i < 6; i++) nut(c, 'water', -84 + i * 34, -40 + ((t * .8 + hash(i)) % 1) * 110, 5); };
  const cud = (c, t, p, f) => { // Idissling: kindtänderna maler i sidled tills gräset är fint.
    bg(c, '#8f3a4c'); const dx = Math.sin(t * 4.5) * 24, dy = Math.cos(t * 9) * 5; oval(c, 0, 8, 84, 24, f.mash, 4); straws(c, f, Math.round(lerp(9, 22, p)), t * 2, -10, 26, lerp(24, 6, p), lerp(7, 4, p));
    const row = (y, d, o) => { for (let i = -2; i < 3; i++) { const x = i * 48 + o; c.beginPath(); c.moveTo(x - 23, y + d * 90); c.lineTo(x - 23, y + d * 10); c.quadraticCurveTo(x - 14, y - d * 14, x - 5, y + d * 5); c.quadraticCurveTo(x + 6, y - d * 14, x + 14, y + d * 3); c.quadraticCurveTo(x + 20, y - d * 6, x + 23, y + d * 10); c.lineTo(x + 23, y + d * 90); c.closePath(); c.fillStyle = d < 0 ? '#fffdf4' : '#f1e6ca'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); line(c, [[x - 5, y + d * 14], [x - 5, y + d * 42]], 3, '#d9c79a'); } };
    row(-24, -1, 0); row(36 + dy, 1, dx); for (let i = 0; i < 9; i++) nut(c, 'water', -90 + i * 23, -40 + ((t * .9 + hash(i)) % 1) * 90, 5); };
  const up = (c, t, p, f) => at(c, 0, 0, [1, -1], 0, () => eso(c, t, p, f)); // Baklänges: upp igen!
  const rumen = (c, t, p, f) => { // Våmmen: en jästank full av mikrober som bryter ner fibrerna.
    bg(c, '#6d3040'); c.beginPath(); c.moveTo(-110, 110); for (let x = -110; x <= 110; x += 8) c.lineTo(x, -34 + Math.sin(x * .04 + t * 1.6) * 8); c.lineTo(110, 110); c.fillStyle = f.liquid ? '#7fb8a0' : mix('#93a03e', f.mash, .45); c.fill();
    if (!f.liquid) straws(c, f, 17, t * .8, -38, 14, lerp(24, 13, p)); else for (let i = 0; i < 12; i++) nut(c, 'water', hash(i) * 190 - 95, lerp(-90, 90, (t * .4 + hash(i + 3)) % 1), 9);
    for (let i = 0; i < 12; i++) { const k = (t * .45 + hash(i + 20)) % 1; dot(c, hash(i + 2) * 180 - 90, lerp(95, -92, k), 4 + k * 9, 'rgba(214,240,140,.7)', 2); }
    for (let i = 0; i < 10; i++) { const k = (t * .3 + hash(i + 70)) % 1; if (hash(i + 71) < .3 + p) nut(c, 'carb', (i % 2 ? 1 : -1) * lerp(20, 118, k), 20 + hash(i + 73) * 60, 7, t); }
    ['#7ad0c4', '#ffb14a', '#f58fb4', '#b9a4ff', '#ffe15a'].forEach((k, i) => bug(c, Math.sin(t * .7 + i * 1.9) * 74, 30 + Math.cos(t * .9 + i * 2.3) * 42, i % 2 ? 12 : 16, k, t * 1.3 + i));
    for (let i = 0; i < 9; i++) for (const q of [-1, 1]) oval(c, q * (99 - Math.sin(t * 2 + i) * 3), -92 + i * 23, 15, 7, '#c9877a', 3, q * .2); };
  const retic = (c, t, p, f) => { // Nätmagen: bikakemönster som silar. Bara fina bitar får gå vidare.
    bg(c, '#a9525a'); for (let r = -3; r < 4; r++) for (let q = -4; q < 5; q++) { const x = q * 38 + (r & 1) * 19, y = r * 33; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + Math.sin(i * TAU / 6) * 18, y + Math.cos(i * TAU / 6) * 18); c.closePath(); c.fillStyle = '#7d2f40'; c.fill(); c.strokeStyle = '#f0a49b'; c.lineWidth = 6; c.stroke(); }
    for (let i = 0; i < 20; i++) { const k = (t * .28 + hash(i)) % 1, big = i % 4 === 0, y = big ? -30 - Math.abs(Math.sin(k * 9)) * 42 : lerp(-110, 112, k), x = hash(i + 7) * 176 - 88; if (f.liquid) nut(c, 'water', x, lerp(-110, 112, k), 9); else big ? (line(c, [[x - 18, y], [x + 18, y + 6]], 13, INK), line(c, [[x - 18, y], [x + 18, y + 6]], 8, f.flesh)) : chunk(c, f, i, x, y, 6); } };
  const omasum = (c, t, p, f) => { // Bladmagen: blad som sidor i en bok pressar ur vattnet.
    bg(c, f.liquid ? '#8fdcf5' : mix(f.mash, '#8a7a3a', .3)); const sq = Math.sin(t * 2.2) * 6;
    for (let i = -3; i < 4; i++) { const x = i * 32, w = Math.sin(t * 2.2 + i) * 5, L = i % 2 ? 62 : 88; shape(c, new Path2D(`M${x - 12} -112C${x - 13 + sq * .4} -40 ${x - 9 + w} ${L - 50} ${x + w} ${L}C${x + 9 + w} ${L - 50} ${x + 13 - sq * .4} -40 ${x + 12} -112Z`), '#f0a49b', 4); for (let k = 0; k < 6; k++) dot(c, x + w * k / 8, -84 + k * 22, 2.8, '#c96a74'); }
    for (let i = 0; i < 14; i++) { const k = (t * .4 + hash(i)) % 1, g = (i % 7 - 3) * 32 + 16; if (!f.liquid) chunk(c, f, i, g, lerp(-110, 110, k), 5); const m = (t * .5 + hash(i + 40)) % 1; nut(c, 'water', g + (i % 2 ? 1 : -1) * m * 16, -60 + hash(i + 44) * 130, 8 * (1 - m * .7)); } };
  // ---- Spindelns närbilder
  const web = (c, t) => { bg(c, '#e99a62'); for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .1; line(c, [[0, 0], [Math.cos(a) * 130, Math.sin(a) * 130]], 3, '#fff'); } for (let r = 22; r < 130; r += 21) { c.beginPath(); for (let i = 0; i <= 9; i++) { const a = i * TAU / 9 + .1, b = a - TAU / 18, w = Math.sin(t * 3 + r) * 1.5; i ? c.quadraticCurveTo(Math.cos(b) * r * .86, Math.sin(b) * r * .86 + w, Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); } for (let i = 0; i < 13; i++) { const a = (i % 9) * TAU / 9 + .1, r = 22 + (i * 5 % 5) * 21 + (i % 4) * 21; dot(c, Math.cos(a) * r, Math.sin(a) * r, 6 + Math.sin(t * 2 + i), '#bfe9fa', 2.5); } };
  const fang = (c, t, p, f) => { // Ihåliga gifttänder: giftet lugnar nerverna.
    bg(c, f.flesh); const k = ease(p * 3); c.fillStyle = f.skin; c.fillRect(-110, -34, 220, 22); line(c, [[-110, -34], [110, -34]], 4, INK); line(c, [[-110, -12], [110, -12]], 4, INK); c.fillStyle = '#e99a62'; c.fillRect(-110, -110, 220, 74);
    for (let i = 0; i < 4; i++) { const y = 24 + i * 24, n = []; for (let x = -110; x <= 110; x += 8) n.push([x, y + Math.sin(x * .08 + i * 2 + t * 9) * 7 * (1 - p)]); line(c, n, 9, INK); line(c, n, 5, mix('#ffe15a', '#9c8fc0', p * 1.2 - i * .1)); }
    for (const q of [-1, 1]) at(c, q * 40, lerp(-70, -8, k), [q, 1], 0, () => { shape(c, 'M34-90C40-30 26 16-6 58C-14 20-18-40-10-90Z', '#5b3038', 5); shape(c, 'M20-90C22-30 12 10-5 50', 0, 9, '#b78cff'); });
    for (let i = 0; i < 18; i++) { const u = (t * .5 + hash(i)) % 1, q = i % 2 ? 1 : -1; if (k > .6) dot(c, q * 34 + (hash(i + 5) - .5) * 120 * u, lerp(46, 104, u), 7 * (1 - u * .5), '#b78cff', 2); } };
  const silk = (c, t, p) => { // Spinnvårtor: flytande silke blir tråd.
    bg(c, '#35626c'); for (let i = 0; i < 15; i++) { const y0 = -58 + (i % 3) * 56 + (Math.floor(i / 3) - 2) * 8; const n = []; for (let x = 40; x >= -115; x -= 9) n.push([x, lerp(y0, y0 * .35, (40 - x) / 155) + Math.sin(x * .05 - t * 7 + i) * 3]); line(c, n, 3.5, i % 2 ? '#fff' : '#d8e6e4'); }
    for (const y of [-56, 0, 56]) { shape(c, new Path2D(`M110 ${y - 32}L58 ${y - 24}C40 ${y - 20} 40 ${y + 20} 58 ${y + 24}L110 ${y + 32}Z`), '#d9a441', 5); for (let i = -2; i < 3; i++) box(c, 34, y + i * 8 - 3, 17, 6, 3, '#fff3cf', 2.5); for (let i = 0; i < 4; i++) { const u = (t * 1.2 + i / 4) % 1; dot(c, lerp(112, 58, u), y, 6, '#fffdf4', 2); } }
    oval(c, -112, 0, 44, 70, '#fbf7ec', 5); for (let i = -4; i < 5; i++) line(c, [[-112, i * 14], [-74 - Math.abs(i) * 2, i * 13 + Math.sin(t * 6) * 3]], 3, '#cfc8b8'); };
  const melt = (c, t, p, f) => { // Matsmältning utanför kroppen: enzymer löser upp muskler till soppa.
    bg(c, mix(f.flesh, f.mash, p)); const flow = Math.sin(t * 2.4); for (let i = 0; i < 6; i++) { const y = -62 + i * 27, n = 9; for (let k = 0; k < n; k++) { const gone = hash(i * 9 + k) < p * 1.15, x = -100 + k * 25; if (gone) { for (let d = 0; d < 2; d++) nut(c, d ? 'fat' : 'prot', x + flow * 14 + Math.sin(t + k + d * 3) * 8, y + Math.cos(t * 1.3 + i + d * 2) * 10, 5, t + k); } else box(c, x - 13, y - 10, 26, 20, 4, k % 2 ? '#e4574f' : '#f07f74', 3); } }
    for (let i = 0; i < 6; i++) muncher(c, Math.sin(t * .7 + i * 1.1) * 78 + flow * 12, Math.cos(t * .9 + i * 1.9) * 58, 13, t + i, ['#6fd0c8', '#c6e052', '#b9a4ff'][i % 3], Math.cos(t * .7 + i * 1.1) > 0 ? 0 : Math.PI);
    c.beginPath(); c.arc(0, 0, 130, 0, TAU); c.arc(0, 0, 88, 0, TAU, true); c.fillStyle = f.skin; c.fill(); c.beginPath(); c.arc(0, 0, 88, 0, TAU); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); // skalet är kvar
    for (let i = 0; i < 8; i++) { const u = (t * .7 + i / 8) % 1, d = flow > 0 ? u : 1 - u; dot(c, lerp(104, 30, d), lerp(-50, -18, d) + (i % 3 - 1) * 8, 7, flow > 0 ? '#c6e052' : f.mash, 2.5); } }; // vätskan pumpas in och ut
  const filter = (c, t, p, f) => { // Bara vätska slipper igenom hårsilen.
    bg(c, '#7d2c3d'); c.fillStyle = f.mash; c.fillRect(-110, -44, 220, 88); line(c, [[-110, -46], [110, -46]], 6, INK); line(c, [[-110, 46], [110, 46]], 6, INK); for (let i = 0; i < 9; i++) { const u = (t * .3 + hash(i)) % 1; chunk(c, f, i, Math.min(-8 - hash(i + 3) * 26, lerp(-120, 20, u)) + Math.sin(t * 5 + i) * 3, -34 + i * 8.5, 9); }
    for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const x = 2 + i * 6 + k * 2, y = q * 46; line(c, [[x, y], [x + 10 + Math.sin(t * 4 + i) * 3, q * (4 + hash(i + k * 9) * 12)]], 3, k % 2 ? '#3a2320' : '#6b3c30'); }
    for (let i = 0; i < 16; i++) { const u = (t * .55 + hash(i + 20)) % 1; nut(c, ['prot', 'fat', 'water'][i % 3], lerp(-20, 118, u), hash(i + 24) * 66 - 33, 6, t + i); } };
  const pump = (c, t, p, f) => { // Sugmagen: musklerna drar isär väggarna, då sugs soppan in.
    bg(c, '#4d9c9e'); const b = .5 + .5 * Math.sin(t * 5), w = 24 + b * 32; for (let i = 0; i < 4; i++) for (let k = -2; k < 3; k++) at(c, 0, 0, 1, i * TAU / 4, () => { box(c, k * 19 - 7, -112, 14, 112 - w - 4, 5, k % 2 ? '#e4574f' : '#f07f74', 3.5); for (let j = 0; j < 4; j++) line(c, [[k * 19 - 5, -102 + j * (100 - w) / 4], [k * 19 + 5, -102 + j * (100 - w) / 4]], 2, '#a8342f'); });
    box(c, -w - 8, -w - 8, w * 2 + 16, w * 2 + 16, 20, '#ffd6cf', 6); box(c, -w, -w, w * 2, w * 2, 14, f.mash, 4); for (let i = 0; i < 9; i++) nut(c, i % 3 ? 'prot' : 'fat', Math.sin(t * 1.5 + i * 2.2) * w * .7, Math.cos(t * 1.8 + i * 1.7) * w * .7, 7, t + i); };
  const branch = (c, t, p, f) => { // Cellerna äter små droppar och gör klart jobbet inuti sig själva.
    bg(c, '#5c8ce2'); c.fillStyle = f.mash; c.fillRect(-110, -110, 220, 76); for (let i = 0; i < 9; i++) { const u = (t * .2 + i / 9) % 1; dot(c, lerp(-115, 115, u), 86 + Math.sin(t + i) * 9, 8, '#a9c8ff', 2.5); }
    for (let i = -2; i < 3; i++) { const x = i * 44; shape(c, new Path2D(`M${x - 21} 62L${x - 21} -26C${x - 18} ${-46 + Math.sin(t * 2 + i) * 4} ${x + 18} ${-46 + Math.cos(t * 2 + i) * 4} ${x + 21} -26L${x + 21} 62Z`), i % 2 ? '#e0a678' : '#d0905f', 4.5); dot(c, x + 7, 44, 9, '#a2583c', 3); for (let k = 0; k < 3; k++) if (hash(i * 3 + k + 20) < p + .2) dot(c, x - 12 + k * 8, 22 + (k % 2) * 9, 5, NUT.fat, 2); }
    for (let i = 0; i < 16; i++) { const u = (t * .22 + hash(i)) % 1, x = (i % 5 - 2) * 44, k = f.solid[i % f.solid.length], a = span(u, 0, .35), b = span(u, .35, .75), d = span(u, .75, 1), y = lerp(lerp(lerp(-96, -46, a), 40, b), 88, d); if (b > 0 && b < 1) dot(c, x - 5, y, 12, '#ffe9c4', 2.5); nut(c, k, lerp(x + (hash(i + 4) - .5) * 60 * (1 - a) - 5, x + 60, d), y, lerp(8, 4.5, b), t + i); } };
  const malp = (c, t, p) => { // Avfallet blir vita korn, nästan utan vatten. Smart i torr miljö.
    bg(c, '#5c8ce2'); shape(c, 'M-70 34C-70-10 70-10 70 34C78 100-78 100-70 34Z', '#a9785c', 6); for (let i = 0; i < 40; i++) { const y = 84 - Math.floor(i / 8) * 13; if (i / 40 < .15 + p * .85) box(c, -56 + (i % 8) * 14 + (Math.floor(i / 8) % 2) * 5, y, 11, 10, 3, i % 7 === 3 ? '#5d5148' : '#fffdf4', 2); }
    for (const [q, d] of [[-1, 0], [0, .3], [1, .6]]) { const T = new Tube([[q * 74, -112], [q * 86, -70], [q * 38, -40], [q * 26, 14]]); T.draw(c, 25, INK); T.draw(c, 17, '#fff3b8'); for (let i = 0; i < 5; i++) { const u = T.at((t * .35 + i / 5 + d) % 1); box(c, u.x - 4.5, u.y - 4.5, 9, 9, 2, '#fff', 2); } } for (let i = 0; i < 6; i++) nut(c, 'water', lerp(48, 108, (t * .4 + i / 6) % 1), 30 - i * 9, 6); };
  return { web, fang, silk, melt, filter, pump, branch, malp, graze, cud, up, rumen, retic, omasum, abo: stomach, fly: idle, chew, throat, eso, stomach, duo, small, colon, kidney, out: grow, grow, idle };
})();
