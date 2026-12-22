// Den dystopiska staden. g = 0 (smog) .. 1 (grönt och levande). Varje växt gör världen gladare.
const World = (() => {
  const FAR = Array.from({ length: 22 }, (_, i) => ({ x: i / 21, w: .035 + hash(i) * .05, h: .28 + hash(i + 50) * .42, k: hash(i + 90) }));
  const NEAR = Array.from({ length: 13 }, (_, i) => ({ x: i / 12, w: .06 + hash(i + 200) * .07, h: .12 + hash(i + 250) * .3, k: hash(i + 290) }));

  function towers(c, list, W, base, H, col, win, g, t, par) {
    list.forEach((b, i) => {
      const w = Math.max(b.w * W, 34), x = b.x * W - w / 2 + par, h = b.h * H, y = base - h; c.fillStyle = col; c.beginPath(); c.moveTo(x, base + 400); c.lineTo(x, y);
      if (b.k < .35) { c.lineTo(x + w * .25, y - 10); c.lineTo(x + w * .4, y + 14); c.lineTo(x + w * .62, y - 4); c.lineTo(x + w * .8, y + 22); c.lineTo(x + w, y + 12); } // trasigt tak
      else if (b.k < .6) { c.lineTo(x + w * .3, y - w * .3); c.lineTo(x + w, y - w * .3); } else { c.lineTo(x + w * .4, y); c.lineTo(x + w * .4, y - 40); c.lineTo(x + w * .46, y - 40); c.lineTo(x + w * .46, y); c.lineTo(x + w, y); }
      c.lineTo(x + w, base + 400); c.fill();
      for (let r = 0; r < Math.min(9, h / 26 - 1); r++) for (let q = 0; q < 3; q++) { const lit = hash(i * 31 + r * 7 + q) < .12 + g * .5; c.fillStyle = lit ? '#ffe28a' : win; c.fillRect(x + w * (.16 + q * .26), y + 26 + r * 24, w * .15, 11); }
      if (b.k > .8) for (let s = 0; s < 6; s++) { const k = (t * .06 + s / 6 + b.k) % 1; dot(c, x + w * .43 + k * 70, y - 44 - k * 110, 9 + k * 30, `rgba(${g > .6 ? '255,255,255' : '92,62,66'},${(1 - k) * .4 * (1 - g * .6)})`); }
    });
  }
  function back(c, v) {
    const { W, H, t, g, day, base, pan } = v, sky = c.createLinearGradient(0, 0, 0, base);
    const night = ease(span(-Math.sin(day * TAU), -.15, .5));
    sky.addColorStop(0, mix('#c4634f', '#48aebf', g)); sky.addColorStop(.6, mix('#e99a62', '#a5dccb', g)); sky.addColorStop(1, mix('#f6cf86', '#f4f0c0', g)); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    // Sol och måne går runt: matsmältning tar ett till två dygn på riktigt.
    for (const q of [0, 1]) { const a = (day + q * .5) * TAU, x = W * .5 - Math.cos(a) * W * .44, y = base * .8 - Math.sin(a) * base * .66; if (y > base) continue; const r = Math.min(W, H) * .062;
      if (q) { c.globalAlpha = night; dot(c, x, y, r, '#fff3cf'); dot(c, x - r * .3, y - r * .2, r * .2, '#e6d3a4'); dot(c, x + r * .3, y + r * .35, r * .14, '#e6d3a4'); c.globalAlpha = 1; } else { dot(c, x, y, r * 1.7, 'rgba(255,240,190,.28)'); dot(c, x, y, r, '#fff0b5'); } }
    towers(c, FAR, W, base, base, mix('#b5604f', '#7fbfb2', g), mix('#a05246', '#6faea5', g), g, t, -pan * .02);
    for (let i = 0; i < 7; i++) { const s = (.5 + hash(i) * .7) * Math.max(.6, W / 1300), x = ((hash(i + 7) * 1.4 * W + t * (4 + i * 1.5)) % (W * 1.4)) - W * .2, y = base * (.08 + hash(i + 17) * .5); c.fillStyle = g > .5 ? `rgba(255,255,255,${.25 + g * .4})` : 'rgba(255,214,150,.3)'; for (const [a, b, r] of [[-60, 6, 26], [-24, -6, 36], [22, -2, 32], [60, 8, 22]]) { c.beginPath(); c.ellipse(x + a * s, y + b * s, r * s * 1.4, r * s * .7, 0, 0, TAU); c.fill(); } }
    towers(c, NEAR, W, base, base, mix('#7c3f43', '#4c8c86', g), mix('#6a3338', '#3f7a76', g), g, t, -pan * .06);
    // Skylten: från sur till glad.
    const s = Math.max(.55, Math.min(1.15, W / 1200)), bx = W < 700 ? W * .12 : W * .15, by = base - 215 * s - (W < 700 ? 90 : 0);
    if (W >= 560) at(c, bx - pan * .06, by, s, -.03, () => { line(c, [[-60, 50], [-70, 330]], 11, INK); line(c, [[60, 50], [70, 330]], 11, INK); line(c, [[-64, 130], [66, 210]], 6, INK); box(c, -112, -72, 224, 132, 10, '#d9a441', 6); box(c, -98, -58, 196, 104, 6, mix('#5b2f3a', '#ffdf6b', g), 5); const k = lerp(-1, 1, g); for (const q of [-1, 1]) { dot(c, q * 34, -22, 9, g > .5 ? INK : '#f6cf86'); } c.beginPath(); c.moveTo(-42, 16 - k * 6); c.quadraticCurveTo(0, 16 + k * 26, 42, 16 - k * 6); c.strokeStyle = g > .5 ? INK : '#f6cf86'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); });
    if (night > .01) { c.fillStyle = `rgba(35,24,66,${night * .5})`; c.fillRect(0, 0, W, H); }
  }

  // Marken ritas i kroppens koordinater så att den följer kameran. Gräset sprider sig runt varje växt.
  function ground(c, v, x0, x1, y1) {
    const { g, t, plants } = v, top = x => 996 + Math.sin(x * .013) * 10 + Math.sin(x * .031) * 5, G = new Path2D(); G.moveTo(x0, y1); G.lineTo(x0, top(x0)); for (let x = x0; x <= x1 + 40; x += 40) G.lineTo(x, top(x)); G.lineTo(x1 + 40, y1); G.closePath();
    c.fillStyle = mix('#8c5140', '#7fae58', g * g); c.fill(G);
    c.save(); c.clip(G); c.fillStyle = mix('#744034', '#5d9a45', g); for (let i = 0; i < 26; i++) { const x = lerp(x0, x1, hash(i + 400)), y = 1022 + hash(i + 430) * 90; c.beginPath(); c.ellipse(x, y, 20 + hash(i) * 34, 5, 0, 0, TAU); c.fill(); }
    for (const [k, col] of [[1.12, '#5d9a45'], [1, '#79b856']]) { c.fillStyle = col; c.beginPath(); for (const p of plants) { c.moveTo(p.x + p.r * k, p.y); c.ellipse(p.x, p.y, p.r * k, p.r * .3 * k + 8, 0, 0, TAU); } c.fill(); } c.restore();
    c.strokeStyle = INK; c.lineWidth = 6; c.stroke(G);
    // Grässtrån, alla i samma drag för att gå fort på mobilen
    c.beginPath(); for (const p of plants) for (let i = 0, n = Math.floor(p.r / 13); i < n; i++) { const a = hash(p.seed + i) * 2 - 1, x = p.x + a * p.r * .95, y = p.y + (hash(p.seed + i + 40) - .5) * p.r * .42 * Math.sqrt(1 - a * a * .9), h = 14 + hash(p.seed + i + 80) * 16, w = Math.sin(t * 1.8 + x * .02) * 4; if (y < top(x)) continue; for (const q of [-9, 0, 9]) { c.moveTo(x, y); c.quadraticCurveTo(x + q * .4, y - h * .6, x + q + w, y - h * (q ? .8 : 1)); } }
    c.strokeStyle = '#4d8a36'; c.lineWidth = 4.5; c.lineCap = 'round'; c.stroke();
    for (const [x, y, k] of [[-520, 1022, 0], [380, 1016, 1], [610, 1030, 0], [-330, 1080, 1], [-760, 1040, 1], [840, 1050, 0]]) at(c, x, y, 1 - g * .25, .3, () => { if (k) { for (let i = 0; i < 8; i++) at(c, 0, 0, 1, i * TAU / 8, () => box(c, -8, -34, 16, 16, 3, '#a4683f', 4)); dot(c, 0, 0, 25, '#b97a49', 5); dot(c, 0, 0, 9, '#6b3c30', 4); } else { dot(c, 0, 0, 34, '#3d3a42', 5); dot(c, 0, 0, 16, '#7a4839', 5); } });
  }
  // En växt i sin ålder: g 0 = frö, 0.2 = grodd, 1 = fullvuxen.
  function grown(c, food, g, size, t) {
    if (g < .22) { const k = .25 + g * 3.4; line(c, [[0, 0], [Math.sin(t * 2) * 2, -30 * k]], 9, INK); line(c, [[0, 0], [Math.sin(t * 2) * 2, -30 * k]], 4, '#63a844'); leaf(c, 0, -30 * k, k * .75, -.5); leaf(c, 0, -30 * k, k * .75, -2.65, '#7cc254'); }
    else plant(c, food, lerp(.36, 1, (g - .22) / .78) * size, t);
  }

  // Växten som kommer upp: varje mat har sin egen.
  function plant(c, food, k, t) {
    const [kind, a, b] = food.plant, sway = Math.sin(t * 1.6 + food.id.length) * 3; if (k <= 0) return;
    c.save(); c.scale(k, k);
    if (kind === 'tree') { line(c, [[0, 0], [2, -60]], 24, INK); line(c, [[0, 0], [2, -60]], 14, '#8a5a3a'); for (const f of [1, 0]) for (const [x, y, r] of [[-34, -84, 32], [34, -86, 32], [0, -112, 38], [0, -76, 32]]) dot(c, x + sway, y, r + f * 5, f ? INK : '#63a844'); [[-36, -80], [4, -118], [34, -94], [-6, -80], [22, -66]].forEach(([x, y]) => dot(c, x + sway, y, 9, a, 3)); }
    if (kind === 'palm') { line(c, [[0, 0], [6, -50], [sway, -100]], 20, INK); line(c, [[0, 0], [6, -50], [sway, -100]], 11, '#b98a4c'); for (const r of [-2.9, -2.2, -1.57, -.9, -.2]) leaf(c, sway, -100, 1.5, r + sway * .01, r < -1.5 ? '#63a844' : '#7cc254'); for (const x of [-12, 0, 12]) line(c, [[sway + x * .4, -94], [sway + x, -72]], 13, INK), line(c, [[sway + x * .4, -94], [sway + x, -72]], 8, a); }
    if (kind === 'tuft') { oval(c, 0, -4, 24, 17, a, 5); for (const r of [-2.4, -1.9, -1.57, -1.2, -.7]) { leaf(c, 0, -14, 1.5, r + sway * .015, r < -1.5 ? '#63a844' : '#7cc254'); } c.fillStyle = 'rgba(0,0,0,.15)'; }
    if (kind === 'stalk') { line(c, [[0, 0], [sway, -122]], 13, INK); line(c, [[0, 0], [sway, -122]], 7, '#63a844'); [[-24, -2.5], [-48, -.6], [-76, -2.6], [-96, -.5]].forEach(([y, r]) => leaf(c, 0, y, 1.2, r)); oval(c, 13 + sway, -72, 10, 23, a, 4, .3); oval(c, -11 + sway, -52, 10, 22, a, 4, -.3); }
    if (kind === 'wheat') for (const x of [-26, -9, 9, 26]) { line(c, [[x * .5, 0], [x + sway, -84]], 5, '#a8782a'); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) oval(c, x + sway + q * 6, -80 - i * 12, 5, 8, a, 2.5, q * .5); }
    if (kind === 'flower') for (const [x, h, s] of [[-26, 54, .75], [24, 62, .8], [0, 96, 1.15]]) { line(c, [[x * .4, 0], [x + sway, -h]], 10, INK); line(c, [[x * .4, 0], [x + sway, -h]], 5, '#63a844'); leaf(c, x * .6, -h * .4, .7, x < 0 ? -2.6 : -.5); for (let i = 0; i < 8; i++) oval(c, x + sway + Math.cos(i * TAU / 8) * 17 * s, -h + Math.sin(i * TAU / 8) * 17 * s, 12 * s, 8 * s, a, 3, i * TAU / 8); dot(c, x + sway, -h, 11 * s, b, 3); }
    if (kind === 'meadow') { for (const [w, q] of [[9, INK], [5, '#63a844']]) for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * 5, 0); c.quadraticCurveTo(i * 7, -50, i * 13 + sway, -96 + Math.abs(i) * 11); c.strokeStyle = i % 2 && w < 9 ? '#7cc254' : q; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } for (const i of [-3, 0, 2]) oval(c, i * 13 + sway, -100 + Math.abs(i) * 11, 6, 14, a, 3, i * .12); }
    if (kind === 'vine') { line(c, [[0, 0], [0, -124]], 9, INK); line(c, [[0, 0], [0, -124]], 4, '#b98a4c'); const p = []; for (let i = 0; i <= 24; i++) p.push([Math.sin(i * .75) * 13, -i * 5]); line(c, p, 6, '#4d8a36'); for (let i = 1; i < 6; i++) { leaf(c, i % 2 ? 9 : -9, -i * 21, .75, i % 2 ? -.3 : -2.8); oval(c, i % 2 ? -17 : 17, -i * 21 + 8, 5, 13, a, 3, .2); } }
    if (kind === 'bush') { for (const f of [1, 0]) for (const [x, y, r] of [[-28, -28, 26], [28, -28, 26], [0, -48, 32]]) dot(c, x + sway * .5, y, r + f * 5, f ? INK : '#4d9440'); [[-32, -22], [-10, -48], [14, -34], [34, -24], [8, -64], [-6, -20]].forEach(([x, y], i) => shape(c, new Path2D(`M${x - 5} ${y - 6}C${x + 8} ${y - 10} ${x + 7} ${y + 12} ${x - 3} ${y + 17}C${x - 1} ${y + 6} ${x - 7} ${y + 2} ${x - 5} ${y - 6}Z`), a, 2.5)); }
    if (kind === 'pond') { oval(c, 0, 0, 66, 18, a, 5); oval(c, -14 + sway, -3, 22, 5, '#b5ecff'); oval(c, 26, 3, 17, 6, '#63a844', 3); for (let i = 0; i < 5; i++) oval(c, 26 + Math.cos(i * 1.5 + 2.2) * 8, -6 + Math.sin(i * 1.5) * 4, 7, 5, '#ff9fc0', 2, i); for (const x of [-46, -36]) { line(c, [[x, 0], [x + sway, -56]], 4, '#4d8a36'); line(c, [[x + sway, -56], [x + sway, -38]], 9, '#7a4a30'); } }
    c.restore();
  }
  function pot(c, front) {
    if (!front) { oval(c, 0, 994, 60, 14, '#4b2f27', 6); return; }
    shape(c, 'M-60 994C-40 1012 40 1012 60 994L48 1078C30 1088-30 1088-48 1078Z', '#e4574f', 6); shape(c, 'M-64 988C-40 1010 40 1010 64 988L62 1012C36 1030-36 1030-62 1012Z', '#f0766a', 6); shape(c, 'M0 1068C-22 1052-16 1036 0 1046C16 1036 22 1052 0 1068Z', '#ffe9c4', 4);
  }
  function poop(c, x, y, s, f, t) {
    at(c, x, y, s, 0, () => { for (const l of [5, 0]) { const q = l ? INK : f.poop; oval(c, 0, 14, 29 + l, 12 + l, q); oval(c, 0, -1, 21 + l, 10 + l, q); oval(c, 1, -14, 12 + l, 8 + l, q); shape(c, 'M-7-18C-4-28 6-24 7-34C15-26 12-18 8-14Z', q, l ? 8 : 0); }
      if (f.kernels) [[-16, 14], [2, 18], [16, 10], [-9, -4], [10, -4]].forEach(([a, b], i) => oval(c, a, b, 5, 4, '#ffd23f', 2, i)); for (const q of [-1, 1]) { dot(c, q * 8, 2, 5, '#fff', 2); dot(c, q * 8, 3, 2.2, INK); } c.beginPath(); c.arc(0, 8, 6, .2, Math.PI - .2); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); });
  }
  function pat(c, x, y, s, f, t) { // Komocka
    at(c, x, y, s, 0, () => { for (const l of [5, 0]) { const q = l ? INK : f.poop; oval(c, 0, 14, 44 + l, 13 + l, q); oval(c, 1, 5, 33 + l, 10 + l, q); oval(c, -1, -3, 19 + l, 7 + l, q); } oval(c, -10, 2, 12, 3, 'rgba(255,255,255,.22)'); for (let i = 0; i < 6; i++) nut(c, 'fib', hash(i) * 60 - 30, 8 + hash(i + 4) * 12, 3, i); if (f.kernels) for (let i = 0; i < 5; i++) oval(c, hash(i + 9) * 56 - 28, 9 + hash(i + 14) * 10, 5, 4, '#ffd23f', 2);
      for (const q of [-1, 1]) { dot(c, q * 9, 3, 5, '#fff', 2); dot(c, q * 9, 4, 2.2, INK); } c.beginPath(); c.arc(0, 9, 6, .2, Math.PI - .2); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); });
  }
  function splat(c, x, y, s, f, t) { // Spindelns avföring: en vit droppe med mörka korn
    at(c, x, y, s, 0, () => { shape(c, 'M0-26C10-12 26-4 26 10C26 24 12 30 0 30C-12 30-26 24-26 10C-26-4-10-12 0-26Z', '#fffdf4', 5); for (let i = 0; i < 7; i++) dot(c, hash(i + 2) * 34 - 17, 12 + hash(i + 7) * 13, 2.5, '#5d5148'); for (const q of [-1, 1]) { dot(c, q * 8, 4, 3, INK); } c.beginPath(); c.arc(0, 9, 5, .2, Math.PI - .2); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); });
  }
  return { splat, back, ground, plant, grown, pot, poop, pat };
})();
