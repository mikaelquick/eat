// Små hjälpfunktioner som delas av alla filer.
const TAU = Math.PI * 2, INK = '#1c2a31';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const span = (p, a, b) => clamp((p - a) / (b - a));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
// Stabilt "slumptal" 0..1 för ett heltal, så att bilder inte flimrar.
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

const rgb = h => h[0] === '#'
  ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
  : h.match(/[\d.]+/g).slice(0, 3).map(Number);
function mix(a, b, t) {
  const A = rgb(a), B = rgb(b); t = clamp(t);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`;
}

function dot(c, x, y, r, fill, line) {
  c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
}
function oval(c, x, y, rx, ry, fill, line, rot = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
}
function box(c, x, y, w, h, r, fill, line) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
}
// Fyller och ritar kontur på en SVG-path.
const cache = {};
function shape(c, d, fill, line = 4, ink = INK) {
  const p = typeof d === 'string' ? (cache[d] ||= new Path2D(d)) : d;
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (line) { c.strokeStyle = ink; c.lineWidth = line; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
}
function line(c, pts, w, col) {
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke();
}
function at(c, x, y, s, rot, fn) {
  c.save(); c.translate(x, y); if (rot) c.rotate(rot);
  Array.isArray(s) ? c.scale(s[0], s[1]) : c.scale(s, s); fn(c); c.restore();
}

// Mjuk kurva genom punkter, med läge på 0..1 längs hela längden.
class Tube {
  constructor(pts) {
    this.p = []; const g = i => pts[clamp(i, 0, pts.length - 1)];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      const n = Math.max(3, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / 4));
      for (let k = 0; k < n; k++) {
        const t = k / n, q = j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t);
        this.p.push([q(0), q(1)]);
      }
    }
    this.p.push(g(pts.length - 1));
    this.l = [0];
    for (let i = 1; i < this.p.length; i++) this.l.push(this.l[i - 1] + Math.hypot(this.p[i][0] - this.p[i - 1][0], this.p[i][1] - this.p[i - 1][1]));
    this.len = this.l.at(-1);
  }
  at(u) {
    const d = clamp(u) * this.len; let a = 0, b = this.l.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; this.l[m] <= d ? a = m : b = m; }
    const t = (d - this.l[a]) / (this.l[b] - this.l[a] || 1), A = this.p[a], B = this.p[b];
    return { x: lerp(A[0], B[0], t), y: lerp(A[1], B[1], t), a: Math.atan2(B[1] - A[1], B[0] - A[0]) };
  }
  draw(c, w, col) { line(c, this.p, w, col); }
  // Innehåll som knådas framåt i röret.
  fill(c, u0, u1, r, col, t, wave = .22) {
    if (u1 - u0 < .001) return;
    const n = Math.max(2, Math.ceil((u1 - u0) * this.len / 5)); c.fillStyle = col; c.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = lerp(u0, u1, i / n), q = this.at(u), end = Math.min(1, Math.min(i, n - i) / 3 + .45);
      const R = r * end * (1 - wave + wave * Math.sin(u * this.len / 13 - t * 5));
      c.moveTo(q.x + R, q.y); c.arc(q.x, q.y, Math.max(.5, R), 0, TAU);
    }
    c.fill();
  }
}

// Näringens byggstenar: samma form och färg överallt i spelet.
const NUT = { carb: '#ffd23f', prot: '#f0545c', fat: '#fff0b8', fib: '#6fbf4b', water: '#5cc8f2', vit: '#ff9238' };
function nut(c, type, x, y, s = 6, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
  if (type === 'carb') for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6) * s, Math.sin(i * TAU / 6) * s);
  else if (type === 'fib') c.roundRect(-s * 1.7, -s * .4, s * 3.4, s * .8, s * .4);
  else if (type === 'water') { c.moveTo(0, -s * 1.4); c.quadraticCurveTo(s * 1.3, s * .3, 0, s); c.quadraticCurveTo(-s * 1.3, s * .3, 0, -s * 1.4); }
  else if (type === 'vit') for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .55 : s * 1.2; c.lineTo(Math.sin(i * TAU / 10) * r, -Math.cos(i * TAU / 10) * r); }
  else if (type === 'prot') c.roundRect(-s * .85, -s * .85, s * 1.7, s * 1.7, s * .45);
  else c.arc(0, 0, s, 0, TAU);
  c.closePath(); c.fillStyle = NUT[type]; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(1, s * .28); c.lineJoin = 'round'; c.stroke(); c.restore();
}
