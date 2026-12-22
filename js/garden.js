// Trädgården: varje växt har en ålder (g 0..1), växer i realtid och fröar av sig när man låter den vara.
const Garden = (() => {
  const KEY = 'eat-garden-2', CAP = 34, BIG = { tree: 2, palm: 1.8, stalk: 1.5, meadow: 1.25, vine: 1.4 };
  let list = [], seeds = [], wait = 0, dirty = 0; const food = id => FOODS.find(f => f.id === id);
  const make = (f, u, row, g) => ({ f, u, row, g, r: 20, seed: Math.floor(Math.random() * 9999), x: 0, y: 0 });
  // Leta upp den ledigaste platsen
  function free(near) {
    let best = null, d = -1; for (let i = 0; i < 24; i++) { const u = near === undefined ? rnd(-1, 1) : clamp(near + rnd(-.45, .45), -1, 1), row = rnd(3) | 0, m = Math.min(9, ...[...list, ...seeds.map(s => s.p)].map(p => Math.abs(p.u - u) + (p.row === row ? 0 : .05))); if (m > d) { d = m; best = { u, row }; } } return best;
  }
  function save() { dirty = 0; try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), list: list.map(p => [p.f.id, +p.u.toFixed(3), p.row, +p.g.toFixed(3)]) })); } catch { /* sparas inte */ } }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY)); if (s) { const away = clamp((Date.now() - s.t) / 6e5); list = s.list.filter(a => food(a[0])).map(([id, u, row, g]) => make(food(id), u, row, Math.min(1, g + away))); } // växer även när man är borta
      else for (const [id, n] of Object.entries(JSON.parse(localStorage.getItem('eat-garden')) || {})) if (food(id)) for (let i = 0; i < Math.min(2, n); i++) { const q = free(); list.push(make(food(id), q.u, q.row, 1)); } // trädgård från förra versionen
    } catch { /* börja om */ } for (const p of list) p.r = 40 + p.g * 130;
  }
  function add(f, spot, g) { if (list.length >= CAP) list.splice(list.findIndex(p => list.some(q => q !== p && q.f === p.f)) >>> 0 || 0, 1); const p = make(f, spot.u, spot.row, g); list.push(p); save(); return p; }
  // calm = ingen måltid på gång: då växer allt fortare, och stora växter släpper frön.
  function tick(dt, calm, onSeed) {
    for (const p of list) { p.g = Math.min(1, p.g + dt / (calm ? 24 : 80)); p.r = lerp(p.r, 40 + p.g * 130, 1 - Math.exp(-dt * 1.5)); }
    for (const s of seeds) { s.t += dt / 1.8; if (s.t >= 1) { s.done = 1; onSeed(add(s.p.f, s.p, .02)); } } seeds = seeds.filter(s => !s.done);
    if (calm && (wait += dt) > 7) { wait = 0; const ripe = list.filter(p => p.g >= 1).flatMap(p => ['tree', 'palm'].includes(p.f.plant[0]) ? [p, p, p] : [p]); if (ripe.length && list.length + seeds.length < CAP - 6) { const from = ripe[rnd(ripe.length) | 0]; seeds.push({ from, p: make(from.f, ...Object.values(free(from.u)), 0), t: 0 }); } }
    if ((dirty += dt) > 6 && list.length) save();
  }
  const has = f => list.some(p => p.f === f), green = () => clamp(list.reduce((a, p) => a + .35 + p.g * .65, 0) / 15), size = p => BIG[p.f.plant[0]] || 1.1;
  return { get list() { return list; }, get seeds() { return seeds; }, load, save, add, free, tick, has, green, size };
})();
