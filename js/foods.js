// All mat. mix = ungefärlig blandning av byggstenar, stomach/chew = hur lång tid det tar (1 = normalt).
// draw ritar hela maten, core ritar det som blir kvar (skrutt, ben, majskolv).
const eyeShine = (c, x, y, rx, ry, rot = 0) => oval(c, x, y, rx, ry, 'rgba(255,255,255,.55)', 0, rot);
const leaf = (c, x, y, s, rot, col = '#63a844') => at(c, x, y, s, rot, () => shape(c, 'M0 0C8-16 28-18 40-6C30 10 10 12 0 0Z', col, 3 / s));

const FOODS = [
  { id: 'apple', name: 'Äpple', skin: '#e2453c', flesh: '#fff0c4', mash: '#e9d08a', poop: '#8a5a33', chew: 1.1, stomach: .8, crunch: 1,
    mix: { carb: 3, fib: 2, water: 5, vit: 2 }, plant: ['tree', '#e2453c'],
    draw(c) {
      shape(c, 'M0-26C-14-40-46-36-46-2C-46 28-24 46-10 44C-4 43 4 43 10 44C24 46 46 28 46-2C46-36 14-40 0-26Z', '#e2453c');
      shape(c, 'M18-32C46-28 50 24 14 43C36 38 46 20 46-2C46-20 36-32 18-32Z', '#b82f35', 0);
      line(c, [[0, -26], [5, -46]], 5, '#5b3a28'); leaf(c, 5, -38, .75, -.2); eyeShine(c, -26, -10, 6, 13, .4);
    },
    core(c) { shape(c, 'M-20-32C-4-22 4-22 20-32C6-10 6 14 20 40C6 46-6 46-20 40C-6 14-6-10-20-32Z', '#fff0c4'); oval(c, 0, 4, 4, 8, '#6b4026', 2); line(c, [[0, -26], [4, -44]], 5, '#5b3a28'); } },

  { id: 'banana', name: 'Banan', skin: '#ffd23f', flesh: '#fff3c9', mash: '#f0dc9a', poop: '#86592f', chew: .7, stomach: .8,
    mix: { carb: 5, fib: 1, water: 4, vit: 1 }, plant: ['palm', '#ffd23f'],
    draw(c) {
      shape(c, 'M-13 6C-17-20-11-46 2-49C14-46 17-20 13 6Z', '#fff3c9'); line(c, [[2, -36], [3, -10]], 2, '#e0c987');
      shape(c, 'M-15 4C-34 2-42 12-44 24C-32 14-24 16-17 20C-18 34-10 46 2 49C14 45 19 34 17 20C26 14 36 16 46 26C44 12 34 2 15 4C10 12-8 12-15 4Z', '#ffd23f');
      line(c, [[-4, 16], [0, 40]], 3, '#d39b22'); box(c, -4, 44, 11, 9, 3, '#6b4a26', 3);
    } },

  { id: 'carrot', name: 'Morot', skin: '#f58228', flesh: '#ffa64d', mash: '#eda050', poop: '#9a5a2a', chew: 1.3, stomach: .9, crunch: 1,
    mix: { carb: 2, fib: 3, water: 4, vit: 4 }, plant: ['tuft', '#f58228'],
    draw(c) {
      leaf(c, 0, -24, .8, -2.3); leaf(c, 0, -24, .85, -.85); leaf(c, 0, -22, .85, -1.6, '#7cc254');
      shape(c, 'M-20-20C-10-30 10-30 20-20C22 6 8 42 0 50C-8 42-22 6-20-20Z', '#f58228');
      line(c, [[-17, -6], [-6, -4]], 3, '#c85e17'); line(c, [[14, 6], [4, 8]], 3, '#c85e17'); line(c, [[-9, 20], [-1, 21]], 3, '#c85e17'); eyeShine(c, -9, -14, 3, 8, .1);
    } },

  { id: 'corn', name: 'Majs', skin: '#ffd23f', flesh: '#ffe27a', mash: '#ecd07a', poop: '#8a5c2c', chew: 1.1, stomach: .9, kernels: true,
    mix: { carb: 4, fib: 3, water: 3, prot: 1 }, plant: ['stalk', '#ffd23f'],
    draw(c) {
      shape(c, 'M-20 24C-24-20-12-48 0-50C12-48 24-20 20 24Z', '#ffd23f');
      for (let y = -36; y < 22; y += 11) for (let x = -12; x <= 12; x += 8) if (Math.abs(x) < 6 + (y + 48) * .3) oval(c, x, y, 3.6, 4.8, '#ffeb99', 1.4);
      shape(c, 'M0 50C-34 42-36 8-26-8C-14 6-6 18 0 26C6 18 14 6 26-8C36 8 34 42 0 50Z', '#7cc254'); line(c, [[0, 28], [0, 47]], 3, '#4d8a36');
    },
    core(c) { shape(c, 'M-10 30C-12-14-6-40 0-42C6-40 12-14 10 30Z', '#e6cfa0'); shape(c, 'M0 50C-30 42-32 12-24 0C-14 10-6 18 0 26C6 18 14 10 24 0C32 12 30 42 0 50Z', '#7cc254'); } },

  { id: 'beet', name: 'Rödbeta', skin: '#a3214f', flesh: '#cc2f66', mash: '#c03a64', poop: '#7c2836', pee: '#f08aa0', chew: 1.1, stomach: .8, crunch: 1,
    mix: { carb: 2, fib: 2, water: 5, vit: 2 }, plant: ['tuft', '#a3214f'],
    draw(c) {
      leaf(c, 0, -20, .85, -2.2); leaf(c, 0, -20, .85, -.95); leaf(c, 0, -22, .8, -1.6, '#7cc254'); line(c, [[0, -18], [0, -34]], 4, '#cc2f66');
      shape(c, 'M0-20C30-28 44-8 36 14C28 32 8 34 0 52C-8 34-28 32-36 14C-44-8-30-28 0-20Z', '#a3214f'); shape(c, 'M20-20C44-10 34 24 6 36C28 32 40 14 38 2C36-12 30-20 20-20Z', '#7e1740', 0); eyeShine(c, -20, -4, 5, 10, .4);
    } },

  { id: 'bread', name: 'Bröd', skin: '#c9803c', flesh: '#f6d9a2', mash: '#e4c48c', poop: '#80532f', chew: .9, stomach: 1,
    mix: { carb: 6, fib: 2, prot: 1, water: 1 }, plant: ['wheat', '#eab84a'],
    draw(c) {
      shape(c, 'M-34 42C-40 42-40 36-38 4C-56-6-48-40-20-40L20-40C48-40 56-6 38 4C40 36 40 42 34 42Z', '#c9803c');
      shape(c, 'M-28 34L-29-2C-42-10-36-32-18-32L18-32C36-32 42-10 29-2L28 34Z', '#f6d9a2', 0);
      [[-14, -16], [10, -20], [16, 4], [-10, 8], [4, 22], [-18, 24]].forEach(([x, y]) => oval(c, x, y, 4, 2.6, '#dcb573'));
    } },

  { id: 'cheese', name: 'Ost', skin: '#ffc736', flesh: '#ffd867', mash: '#f5d684', poop: '#8d6236', chew: .7, stomach: 1.5,
    mix: { fat: 6, prot: 4, water: 2 }, plant: ['flower', '#fff', '#ffc736'],
    draw(c) {
      shape(c, 'M-46 6L30-34C42-28 46-14 46 6Z', '#ffe08a'); shape(c, 'M-46 6L46 6L46 38L-46 38Z', '#ffc736');
      dot(c, -22, 22, 8, '#e59f1d', 3); dot(c, 14, 28, 6, '#e59f1d', 3); dot(c, 34, 14, 5, '#e59f1d', 3); oval(c, 18, -12, 9, 5, '#f0b93c', 3, -.3);
    } },

  { id: 'egg', name: 'Ägg', skin: '#fffaf0', flesh: '#ffb52e', mash: '#f7dd98', poop: '#8b6034', chew: .6, stomach: 1.3,
    mix: { prot: 5, fat: 4, water: 3, vit: 1 }, plant: ['flower', '#ffcf33', '#6b4026'],
    draw(c) {
      shape(c, 'M0-48C24-46 38-10 38 10C38 34 20 48 0 48C-20 48-38 34-38 10C-38-10-24-46 0-48Z', '#fffaf0'); shape(c, 'M14-42C42-6 34 40-4 48C24 48 38 32 38 10C38-8 28-34 14-42Z', '#e4dccb', 0);
      dot(c, 0, 12, 20, '#ffb52e', 3); eyeShine(c, -7, 5, 5, 4);
    } },

  { id: 'chicken', name: 'Kycklingklubba', skin: '#b8652c', flesh: '#f2c79a', mash: '#d9a878', poop: '#6f4326', chew: 1.4, stomach: 1.6,
    mix: { prot: 7, fat: 3, water: 3 }, plant: ['flower', '#f0545c', '#ffd23f'],
    draw(c) {
      FOODS.bone(c); shape(c, 'M-8 20C-40 6-40-46-2-48C38-48 40 4 10 20C6 24-4 24-8 20Z', '#b8652c'); shape(c, 'M16-42C40-30 34 6 8 20C-2 22 20 6 22-14C24-28 22-36 16-42Z', '#8e4820', 0); eyeShine(c, -16, -24, 6, 12, .5);
    },
    core(c) { FOODS.bone(c); } },

  { id: 'beans', name: 'Bönor', skin: '#b4432e', flesh: '#d9694a', mash: '#c98058', poop: '#74452a', chew: .8, stomach: 1.1, gas: 3,
    mix: { fib: 5, prot: 3, carb: 3, water: 2 }, plant: ['vine', '#b4432e'],
    draw(c) {
      [[-20, -8, .3], [6, -20, -.4], [24, -4, .6], [-4, -4, .1]].forEach(([x, y, r]) => at(c, x, y, 1, r, () => { shape(c, 'M-15-5C-13-15 13-15 15-3C16 8 6 10 2 5C0 3-4 4-6 7C-12 10-17 4-15-5Z', '#b4432e', 3); eyeShine(c, -5, -7, 4, 2); }));
      shape(c, 'M-46 4L46 4C44 30 26 44 0 44C-26 44-44 30-46 4Z', '#4aa3a2'); box(c, -46, 2, 92, 9, 4, '#6fc4bf', 3);
    },
    core(c) { shape(c, 'M-46 4L46 4C44 30 26 44 0 44C-26 44-44 30-46 4Z', '#4aa3a2'); box(c, -46, 2, 92, 9, 4, '#6fc4bf', 3); } },

  { id: 'chili', name: 'Chili', skin: '#e8302a', flesh: '#ff6a45', mash: '#e06a40', poop: '#8c3f26', chew: .7, stomach: .9, hot: true,
    mix: { fib: 2, water: 4, vit: 4, carb: 1 }, plant: ['bush', '#e8302a'],
    draw(c) {
      shape(c, 'M-22-26C-4-38 18-30 20-14C24 14 8 40-26 48C-10 34-12 8-22-6C-26-12-28-20-22-26Z', '#e8302a'); eyeShine(c, 6, -14, 4, 10, -.1);
      shape(c, 'M-28-20C-24-36 10-40 22-18C10-24 4-18-2-22C-8-16-18-22-28-20Z', '#63a844', 3); line(c, [[-4, -32], [0, -48]], 6, '#4d8a36');
    } },

  { id: 'water', name: 'Vatten', skin: '#5cc8f2', flesh: '#9fe1fa', mash: '#7ed2f4', poop: '#7ed2f4', liquid: true, stomach: .4,
    mix: { water: 12 }, plant: ['pond', '#5cc8f2'],
    draw(c, level = 1) {
      const top = lerp(42, -26, level);
      if (level > .02) { c.beginPath(); const w = y => lerp(24, 33, (42 - y) / 84); c.moveTo(-w(top), top); c.quadraticCurveTo(0, top + 5, w(top), top); c.lineTo(24, 42); c.lineTo(-24, 42); c.fillStyle = '#5cc8f2'; c.fill(); dot(c, -8, lerp(top, 42, .5), 3, '#d5f3ff'); dot(c, 9, lerp(top, 42, .7), 4, '#d5f3ff'); }
      shape(c, 'M-34-44L34-44L25 44L-25 44Z', 'rgba(255,255,255,.28)'); line(c, [[-22, -32], [-17, 20]], 4, 'rgba(255,255,255,.8)');
    } },

  { id: 'grass', name: 'Gräs', skin: '#4d9440', flesh: '#7cc254', mash: '#7fa544', poop: '#66572b', chew: .8, stomach: 1, mix: { fib: 7, water: 4, prot: 1, carb: 1 }, plant: ['meadow', '#c9b45a'],
    draw(c) { for (const [w, l] of [[12, 1], [7, 0]]) for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * 3, 46); c.quadraticCurveTo(i * 5, 0, i * 10, -46 + Math.abs(i) * 7 + (i % 2) * 8); c.strokeStyle = l ? INK : i % 2 ? '#4d9440' : '#7cc254'; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } box(c, -20, 14, 40, 12, 6, '#d9a441', 4); } },
  { id: 'hay', name: 'Hö', skin: '#d9a83c', flesh: '#f3d47a', mash: '#b9a24e', poop: '#6b532a', chew: 1, stomach: 1.3, mix: { fib: 9, carb: 2, prot: 1 }, plant: ['flower', '#5c9ce8', '#ffe28a'],
    draw(c) { for (let i = 0; i < 9; i++) line(c, [[-46 + i * 11, -20], [-50 + i * 12.500, -34 - hash(i) * 10]], 4, '#d9a83c'); box(c, -48, -26, 96, 62, 12, '#ecc65c'); for (let i = 0; i < 15; i++) { const x = hash(i) * 74 - 38, y = hash(i + 20) * 44 - 16; line(c, [[x, y], [x + 13, y + hash(i + 5) * 8 - 4]], 3, i % 2 ? '#c9962f' : '#fbe7a4'); } for (const x of [-22, 22]) line(c, [[x, -25], [x, 35]], 6, '#c4574a'); } },
  { id: 'clover', name: 'Klöver', skin: '#e987ae', flesh: '#6fbf4b', mash: '#86a64c', poop: '#665a2d', chew: .8, stomach: .9, gas: 1, mix: { fib: 5, water: 4, prot: 4 }, plant: ['flower', '#f3a0c0', '#e06a98'],
    draw(c) { for (const [x, y] of [[-24, -6], [24, -2]]) { line(c, [[0, 48], [x, y]], 5, '#4d8a36'); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - 1.57; oval(c, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 12, 12, '#6fbf4b', 3.500); } dot(c, x, y, 5, '#a9dd84'); } line(c, [[0, 48], [0, -24]], 6, '#4d8a36'); dot(c, 0, -30, 20, '#e987ae', 4); for (let i = 0; i < 9; i++) line(c, [[Math.cos(i * .7) * 5, -28 + Math.sin(i * .7) * 5], [Math.cos(i * .7) * 14, -30 + Math.sin(i * .7) * 14]], 4, i % 2 ? '#ffd0e0' : '#d0648f'); } },
  { id: 'dandelion', name: 'Maskros', skin: '#ffcf33', flesh: '#6fbf4b', mash: '#a3ab48', poop: '#6b5a2c', chew: .7, stomach: .9, mix: { fib: 4, water: 5, vit: 3 }, plant: ['flower', '#ffcf33', '#ff9f2e'],
    draw(c) { leaf(c, 0, 46, 1.100, -2.600); leaf(c, 0, 46, 1.100, -.550, '#7cc254'); line(c, [[0, 46], [0, -10]], 11, INK); line(c, [[0, 46], [0, -10]], 6, '#7cc254'); for (let i = 0; i < 14; i++) oval(c, Math.cos(i * TAU / 14) * 21, -20 + Math.sin(i * TAU / 14) * 21, 11, 6, '#ffcf33', 3, i * TAU / 14); dot(c, 0, -20, 19, '#ffcf33'); for (let i = 0; i < 9; i++) oval(c, Math.cos(i * .7) * 10, -20 + Math.sin(i * .7) * 10, 6, 3, '#ff9f2e', 0, i * .7); } },
  { id: 'oats', name: 'Havre', skin: '#d9a83c', flesh: '#f6dc98', mash: '#d2b569', poop: '#75582c', chew: .9, stomach: .9, mix: { carb: 7, fib: 3, prot: 2 }, plant: ['wheat', '#eab84a'],
    draw(c) { shape(c, 'M-44-4L44-4L34 44L-34 44Z', '#8aa0a8'); line(c, [[-38, 14], [38, 14]], 5, '#c4d2d6'); c.beginPath(); c.moveTo(-44, -4); c.quadraticCurveTo(0, -50, 44, -4); c.closePath(); c.fillStyle = '#ecc65c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 14; i++) { const x = hash(i + 3) * 64 - 32; oval(c, x, -7 - hash(i + 8) * (20 - Math.abs(x) * .45), 6, 3.500, i % 2 ? '#fbe7a4' : '#d9a83c', 1.500, i); } } },

  { id: 'housefly', name: 'Fluga', skin: '#4b5a78', flesh: '#e2a07c', mash: '#d8a072', poop: '#fffdf4', chew: 1, stomach: 1, mix: { prot: 6, fat: 3, water: 4 }, plant: ['tree', '#ffb3cf'],
    draw(c) { for (const [x, y] of [[-20, 30], [0, 36], [20, 30]]) for (const q of [0, 1]) line(c, [[x * .5, 14], [x + q * 6, y - 8], [x * 1.5 + q * 4, y + 10]], 4, INK); for (const q of [-1, 1]) oval(c, q * 27, -14, 28, 14, 'rgba(214,240,250,.9)', 3.500, q * -.5); for (const q of [-1, 1]) line(c, [[q * 12, -8], [q * 42, -26]], 2, '#7fa6b5'); oval(c, 0, 14, 19, 26, '#4b5a78', 4); for (let i = 0; i < 3; i++) line(c, [[-15 + i * 2, 12 + i * 9], [15 - i * 2, 12 + i * 9]], 3, '#33405a'); oval(c, 0, -8, 16, 13, '#64789c', 4); for (const q of [-1, 1]) { oval(c, q * 12, -28, 12, 14, '#d8403c', 4); dot(c, q * 12 - 3, -33, 4, 'rgba(255,255,255,.8)'); } line(c, [[0, -20], [0, -13]], 4, INK); } },
  { id: 'hopper', name: 'Gräshoppa', skin: '#5a9c3c', flesh: '#b9d98a', mash: '#b9b45e', poop: '#fffdf4', chew: 1, stomach: 1.2, mix: { prot: 8, fat: 2, water: 4 }, plant: ['tree', '#ffb53a'],
    draw(c) { line(c, [[-28, -14], [-40, -44]], 3.500, INK); line(c, [[-34, -14], [-54, -36]], 3.500, INK); for (const x of [-20, -6]) line(c, [[x, 10], [x - 7, 26], [x - 2, 42]], 5, INK); shape(c, 'M-46-2C-46-20-28-24-16-18C10-20 40-8 54 8C36 20 4 22-16 18C-36 20-46 14-46-2Z', '#7cc254'); shape(c, 'M-12-16C14-24 42-10 56 4C36 8 8 4-12-16Z', '#5a9c3c', 3.500); for (let i = 0; i < 3; i++) line(c, [[2 + i * 13, 8], [0 + i * 13, 16]], 3, '#5a9c3c'); line(c, [[4, 12], [26, -40], [44, 42]], 13, INK); line(c, [[4, 12], [26, -40]], 8, '#8fd05f'); line(c, [[26, -40], [44, 42]], 5, '#5a9c3c'); dot(c, -34, -8, 8, '#fff', 3); dot(c, -36, -7, 3.500, INK); } },
];
FOODS.bone = c => { line(c, [[0, 10], [0, 40]], 17, INK); dot(c, -7, 43, 8, INK); dot(c, 7, 43, 8, INK); line(c, [[0, 8], [0, 40]], 10, '#fff6e2'); dot(c, -7, 43, 5, '#fff6e2'); dot(c, 7, 43, 5, '#fff6e2'); };

for (const f of FOODS) {
  // Blandad lista av byggstenar, t.ex. ['water','carb',...], som partiklar plockas ur.
  const all = Object.entries(f.mix).flatMap(([k, n]) => Array(n).fill(k));
  f.bits = all.map((k, i) => [k, hash(i + 3)]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  f.solid = f.bits.filter(k => k !== 'water');
}
// Färdig bild av maten, så att vi kan ta tuggor ur den.
function sprite(food) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 240;
  const c = cv.getContext('2d'); c.translate(120, 120); c.scale(2, 2); food.draw(c); return cv;
}
