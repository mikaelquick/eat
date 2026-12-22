// Delar som alla robotkroppar använder.
const pipe = (c, tube, w, col, hi) => { tube.draw(c, w + 7, INK); tube.draw(c, w, col); if (hi) { c.save(); c.translate(-w * .22, -w * .22); tube.draw(c, w * .16, hi); c.restore(); } };
const pulse = (s, id) => 1 + .12 * (s.bump[id] || 0) * Math.sin(s.clock * 26);
const about = (c, x, y, k, fn) => { c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y); fn(); c.restore(); };
const glow = (c, x, y, r, a, col = '255,226,110') => { if (a < .02) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

function limb(c, a, b, d, w, e) { // Led för led: två glasrör med metallskelett i.
  line(c, [a, b, d], w + 9, INK); line(c, [a, b, d], w, mix('#8fd3d0', '#ffe48a', e * .7)); line(c, [a, b, d], w * .34, '#5b7079'); line(c, [a, b, d], 4, '#e4574f');
  c.save(); c.translate(-w * .28, -w * .1); line(c, [a, b, d], 4, 'rgba(255,255,255,.6)'); c.restore();
  dot(c, ...b, w * .56, '#d9a441', 4); dot(c, ...b, w * .2, '#8a6424', 2);
}
