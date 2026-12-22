{
  const $ = id => document.getElementById(id), cv = $('stage'), c = cv.getContext('2d'), belt = $('belt'), BODIES = [Human, Cow, Spider]; let body = Human;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const NAMES = { fly: 'Maten är på väg till munnen', chew: 'Munnen tuggar och blandar med saliv', throat: 'Sväljer, struplocket stänger luftstrupen', eso: 'Matstrupen trycker ner maten', stomach: 'Magsäcken knådar med magsyra', duo: 'Tolvfingertarmen får galla och enzymer', small: 'Tunntarmen suger upp näringen', colon: 'Tjocktarmen suger upp vatten', kidney: 'Njurarna renar blodet och gör kiss', out: 'Resterna kommer ut', grow: 'En växt växer upp' };
  const st = { clock: 0, day: .16, meals: [], mouth: 0, smile: .5, hot: 0, energy: .12, look: { x: 0, y: 400 }, bump: {}, vol: 0, chyme: '', churn: 0, bile: 0, liver: 0, kidney: 0, colonWork: 0, bladder: .15, pee: '#ffe15a', squint: false, squirm: 0 };
  let W = 0, AH = 0, s0 = 1, cx = 0, cy = 0, lens = { x: 0, y: 0, r: 0 }, seen = null, tucked = false, side = false, speed = 1, paused = false, last = 0, dprMax = 2;
  let bits = [], puffs = [], follow = null, peek = null, drag = null, pointer = null, idle = 0, joy = 0, burp = 0, hunger = 0, ask = false, askT = 0, enterX = 0, green = 0;
  const cam = { x: 0, y: 520, z: 1 }, hands = [{ x: -226, y: 650 }, { x: 226, y: 650 }];
  Garden.load(); green = Garden.green();

  // Varje skärmform får sin egen uppställning: bandet ligger nere, eller till höger på en liggande mobil.
  function resize() {
    side = innerHeight < 560 && innerWidth > innerHeight; document.body.classList.toggle('side', side);
    W = innerWidth - (side ? belt.offsetWidth : 0); AH = innerHeight - (side ? 0 : belt.offsetHeight);
    const d = Math.min(devicePixelRatio || 1, dprMax); cv.width = Math.round(W * d); cv.height = Math.round(AH * d); cv.style.width = W + 'px'; cv.style.height = AH + 'px'; cv.dpr = d;
    let r, x, y; cy = AH / 2;
    if (body.wide) {
      if (W / AH > 1.2) { const pad = side ? 62 : 84; s0 = Math.min(AH / 830, (W - pad) * .68 / 980); cx = Math.max(470 * s0 + pad, W * .34); const R = cx + 485 * s0; r = Math.min(AH * .3, (W - R - 14) / 2.3); x = (R + W) / 2; y = Math.max(r * 1.12 + 10, AH * .4); }
      else { s0 = Math.min(W / 985, AH * .62 / 760); cx = W / 2 + 5 * s0; const back = AH - 595 * s0; r = Math.min(W * .34, (back - 34) / 2.24); x = W - r * 1.12 - 12; y = r * 1.12 + 12; cy = (y + r * 1.12 + AH) / 2; }
    } else if (W < 620) { s0 = Math.min(AH / 1150, W / 490); cx = W * .39; r = Math.min(W * .19, AH * .16); x = W - r - 22; y = r + 22; }
    else if (W < 1000 && !side) { s0 = Math.min(AH / 1150, W / 960); cx = W * .37; r = Math.min(W * .165, AH * .29); x = W - r - 22; y = Math.max(r + 24, AH * .4); }
    else { s0 = AH / 1150; cx = W * .5; r = Math.min(W * .175, AH * (side ? .36 : .29), 215); x = W * .82; y = Math.max(r + 24, AH * .4); }
    lens = { x, y, r }; seen ||= { ...lens };
  }
  const baseY = () => 1095 - (AH - cy) / s0, scale = () => s0 * cam.z, toS = (x, y) => ({ x: cx + (x - cam.x) * scale(), y: cy + (y - cam.y) * scale() }), toW = (x, y) => ({ x: (x - cx) / scale() + cam.x, y: (y - cy) / scale() + cam.y });

  // ---- Mata roboten
  const busy = () => st.meals.length > 2 || st.meals.some(m => body.oral.includes(m.id));
  function feed(food, sx, sy) {
    if (busy()) { Sound.no(); return false; }
    const m = { food, i: 0, t: 0, p: 0, plan: body.phases(food), bites: 0, from: toW(sx, sy), beat: 0, cv: food.liquid ? null : sprite(food) }; m.id = m.plan[0][0];
    st.meals.push(m); follow = m; peek = null; paused = false; ask = false; choose(false); paintButtons(); say(food.name); return true;
  }
  const say = t => { $('status').textContent = t; };
  const CUT = [25, 78, 128, 178, 240], CS = 1.1;
  function bite(m) {
    m.bites++; const y = CUT[m.bites], g = m.cv.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 0, 240, y - 14); for (let x = 20; x < 240; x += 36) { g.beginPath(); g.arc(x, y - 16, 22, 0, TAU); g.fill(); } g.restore();
    Sound.crunch(m.food.crunch); for (let i = 0; i < 7; i++) puffs.push({ x: body.mouth.x + rnd(-34, 34), y: body.mouth.y + 4, vx: rnd(-90, 90), vy: rnd(-120, -20), g: 420, r: rnd(3, 7), life: .8, max: .8, col: i % 2 ? m.food.skin : m.food.flesh });
  }

  function enter(m) {
    const f = m.food; say(body.names?.[m.id] || NAMES[m.id] || ''); if (['throat', 'cuddown'].includes(m.id)) Sound.gulp(); if (m.id === 'cudup') { Sound.tone(80, 320, .55, 'triangle', .13); Sound.bubble(); } if (['retic', 'omasum'].includes(m.id)) Sound.squirt(); if (m.id === 'eso') Sound.tone(200, 90, .5, 'sine', .08); if (['stomach', 'rumen', 'abo'].includes(m.id)) Sound.rumble(); if (m.id === 'duo') Sound.squirt();
    if (m.id === 'colon' || m.id === 'kidney') st.pee = f.pee || (f.liquid ? '#fff2a0' : '#ffe15a'); if (m.id === 'out') st.squirm = 1;
  }
  const every = (m, dt, gap) => (m.beat += dt) > gap && ((m.beat = 0), true);
  const pick = a => a[rnd(a.length) | 0];

  // Näring som åker med blodet: tarm -> lever -> hjärta -> hela kroppen. Fett tar en egen väg (lymfan) till hjärtat.
  function absorb(m, r, from, kind) {
    const k = kind || (from ? 'carb' : pick(m.food.bits)); if (k === 'fib') return; const q = from || body.gut.at(lerp(Math.max(r.gut[0], body.DUO), r.gut[1], rnd()));
    const end = k === 'water' && rnd() < .5 ? [pick(body.kidneys), body.bladder] : [pick(body.limbs)];
    bits.push({ type: k, pts: [[q.x, q.y], ...(k === 'fat' || !body.liver ? [] : [body.liver]), body.heart, ...end], t: 0, kid: end.length > 1, milk: end[0].join() === String(body.store || body.udder) });
  }

  function update(dt) {
    st.clock += dt; const live = st.meals.length > 0; st.day += dt * (live ? .026 : .004);
    for (const m of st.meals) {
      const d = m.plan[m.i][1]; m.t += dt;
      if (m.t >= d) { const nx = m.plan[m.i + 1]; if (nx && ((nx[0] === 'out' && st.meals.some(o => o !== m && ['out', 'grow'].includes(o.id))) || (nx[0] === 'cudup' && st.meals.some(o => o !== m && body.oral.includes(o.id))))) m.t = d * .999; else if (!nx) { m.done = true; continue; } else { m.t -= d; m.i++; m.id = nx[0]; m.beat = 0; m.p = 0; enter(m); } }
      m.p = clamp(m.t / m.plan[m.i][1]); const { id, p, food: f } = m, r = body.progress(m);
      if (id === 'chew') { if (!f.liquid) { while (m.bites < 4 && p > .06 + m.bites * .17) bite(m); if (m.bites > 3 && every(m, dt, .36)) Sound.crunch(f.crunch && p < .8); } else if (every(m, dt, .5)) Sound.gulp(); }
      if (body.soak?.[id]) { m.sp = (m.sp || 0) + dt * 5; while (m.sp > 1) { m.sp--; absorb(m, r, body.soak[id](), pick(f.bits)); } if (every(m, dt, .42)) Sound.ping(); }
      if (id === 'bite' && every(m, dt, .7)) p < .5 ? Sound.noise(.12, 3200, .1, 4) : Sound.drip();
      if (id === 'wrap' && every(m, dt, .28)) Sound.noise(.16, 2400, .05, 3);
      if (id === 'spit' && every(m, dt, .55)) rnd() < .4 ? Sound.squirt() : Sound.bubble();
      if (id === 'suck' && every(m, dt, .5)) Sound.tone(170, 520, .34, 'triangle', .07); // slurp
      if (id === 'pump' && every(m, dt, 1.05)) Sound.gulp(); if (id === 'malp' && every(m, dt, .5)) Sound.drip();
      if (id === 'cudchew' && every(m, dt, .7)) Sound.noise(.3, 500, .16, .9);
      if (id === 'rumen' && !f.liquid) { m.sp = (m.sp || 0) + dt * 2.5; while (m.sp > 1) { m.sp--; absorb(m, r, { x: rnd(-20, 160), y: rnd(570, 700) }); } } // fibrerna blir energi redan i våmmen
      if (id === 'omasum' || id === 'abo') { if (every(m, dt, .5)) Sound.bubble(); }
      if (id === 'stomach' || id === 'rumen') { if (every(m, dt, .45)) Sound.bubble(); if (!m.burp && p > (id === 'rumen' ? .6 : .35) && (id === 'rumen' || f.liquid || f.gas || f.id === 'bread')) { m.burp = 1; burp = .5; Sound.tone(130, 75, .4, 'sawtooth', .08); for (let i = 0; i < 5; i++) puffs.push({ x: body.mouth.x, y: body.mouth.y - 17, vx: rnd(20, 80) * (id === 'rumen' ? -1 : 1), vy: rnd(-60, -10), g: -20, r: rnd(8, 15) * (id === 'rumen' ? 1.5 : 1), life: 1.4, max: 1.4, col: id === 'rumen' ? '#cfe88a' : '#e9f7d0' }); } }
      if (id === 'duo' && every(m, dt, 1.1)) Sound.squirt();
      if (id === 'small') { if (r.gut[1] > r.gut[0] + .02) { m.sp = (m.sp || 0) + dt * 6; while (m.sp > 1) { m.sp--; absorb(m, r); } } if (every(m, dt, .42)) Sound.ping(); }
      if (id === 'colon' || id === 'kidney') {
        st.bladder = Math.min(1, st.bladder + dt * (f.liquid ? .13 : .012 * (f.mix.water || 1))); m.sp = (m.sp || 0) + dt * (id === 'kidney' ? 5 : 1.8);
        while (m.sp > 1) { m.sp--; const q = body.colon.at(rnd(r.colon[0], r.colon[1] || 1)); bits.push({ type: 'water', kid: true, t: 0, pts: [...(id === 'colon' ? [[q.x, q.y]] : []), body.heart, pick(body.kidneys), body.bladder] }); }
        if (every(m, dt, f.gas ? 1.7 : .8)) { if (f.gas && id === 'colon') { Sound.toot(); for (let i = 0; i < 5; i++) puffs.push({ x: body.out.x + rnd(-28, 22), y: body.out.y + 20, vx: rnd(30, 130), vy: rnd(-30, 20), g: -25, r: rnd(12, 24), life: 1.6, max: 1.6, col: '#bfe07a' }); } else id === 'kidney' ? Sound.drip() : Sound.bubble(); }
      }
      if (id === 'out') { if (p > .1 && p < .65) { st.bladder = Math.max(.08, st.bladder - dt * .5); if (every(m, dt, .16)) Sound.drip(); } if (p > .72 && !m.plop) { m.plop = 1; f.liquid ? Sound.drip() : Sound.plop(); } }
      if (id === 'grow') { if (!m.up) { m.up = 1; m.spot = Garden.free(); Sound.grow(); }
        if (p > .86 && !m.planted) { m.planted = 1; const q = Garden.add(f, m.spot, .28); place(q); q.pop = 1; joy = 2.6; ask = true; askT = 0; Sound.plop(); Sound.yay(); badges(); burst(q, 16); } }
    }
    st.meals = st.meals.filter(m => !m.done); if (follow && follow.done) follow = st.meals.at(-1) || null;
    // Kroppens läge
    const M = st.meals, has = id => M.find(m => m.id === id), to = (k, v, s) => { st[k] = lerp(st[k], v, 1 - Math.exp(-s * dt)); };
    let vol = 0; for (const m of M) { const r = body.progress(m); if (r.vol) { vol += r.vol * .75; st.chyme = m.food.liquid ? '#7ed2f4' : mix('#d9d25c', mix(m.food.mash, '#d9b25a', .4), m.id === 'eso' ? .4 : m.id === 'stomach' ? .4 + m.p * .6 : 1); } }
    if (!vol) st.chyme = '#cfd84f'; to('vol', Math.max(.07, Math.min(1, vol)), 5); to('churn', has('stomach') ? 1 : has('duo') ? .6 : .1, 3); to('bile', has('duo') ? 1 : 0, 2); to('liver', has('small') || has('duo') ? 1 : 0, 2); to('kidney', has('kidney') || has('colon') ? 1 : 0, 2); to('colonWork', has('colon') || has('out') ? 1 : 0, 3);
    to('hot', M.some(m => m.food.hot && ['chew', 'throat', 'eso', 'stomach'].includes(m.id) && (m.id !== 'chew' || m.p > .3)) ? 1 : 0, 1.6); st.energy = Math.max(.12, st.energy - dt * .012); green = lerp(green, Garden.green(), 1 - Math.exp(-dt));
    burp = Math.max(0, burp - dt); joy = Math.max(0, joy - dt); for (const k in st.bump) st.bump[k] = Math.max(0, st.bump[k] - dt * 1.6);
    const eat = has('fly') || has('chew'), cud = has('cudchew'), out = has('out'); st.squint = !!(out && out.p < .5 && out.p > .05) || joy > 1.9;
    let mouth = 0; if (drag) mouth = clamp(1.25 - Math.hypot(st.look.x - body.mouth.x, st.look.y - body.mouth.y) / 620, .25); if (eat) mouth = eat.id === 'fly' ? 1 : eat.food.liquid ? .4 : eat.bites < 4 ? .25 + .7 * Math.abs(Math.cos((eat.p - .06) / .17 * Math.PI)) : Math.abs(Math.sin(st.clock * 6)) * .5; if (cud) mouth = .3; if (burp) mouth = .8; if (joy) mouth = .75;
    to('mouth', mouth, 16); to('smile', joy || drag ? 1 : .5, 5); st.grind = lerp(st.grind || 0, cud || (body.id === 'cow' && eat && eat.id === 'chew' && !eat.food.liquid) ? 1 : 0, 1 - Math.exp(-6 * dt)); body.tick?.(st, dt);
    if (live || drag) idle = 0; else idle += dt; hunger += dt; if (!live && hunger > 9) { hunger = 0; Sound.rumble(); st.bump.stomach = st.bump.rumen = 1; }
    if (ask && !live && !joy && (askT += dt) > 2.5) { ask = false; choose(true); }
    Garden.tick(dt, !live && !joy, q => { place(q); burst(q, 6); Sound.ping(); });
    // Blodets partiklar
    for (const b of bits) { b.t += dt * 1.15; if (b.t >= b.pts.length - 1) { b.dead = 1; if (b.milk) { const q = body.storeKey || 'milk'; st[q] = Math.min(1, (st[q] || 0) + .035); } if (!b.kid) st.energy = Math.min(1, st.energy + .022); } } bits = bits.filter(b => !b.dead);
    for (const q of puffs) { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; } puffs = puffs.filter(q => q.life > 0);
    // Blick och händer
    let look = pointer ? toW(pointer.x, pointer.y) : { x: Math.sin(st.clock * .5) * 260, y: 300 }; if (drag) look = toW(drag.x, drag.y); else if (follow && !pointer) look = body.spot(follow); const g = has('grow'); if (g) look = { x: plantPos(g).x, y: plantPos(g).y - 60 };
    st.look.x = lerp(st.look.x, look.x, 1 - Math.exp(-9 * dt)); st.look.y = lerp(st.look.y, look.y, 1 - Math.exp(-9 * dt));
    for (const [i, q] of [[0, -1], [1, 1]]) {
      let x = q * (226 + Math.sin(st.clock * 1.6) * 5), y = 650 + Math.sin(st.clock * 1.6 + i) * 8; if (idle > 5) { x = q * 70; y = 590 + Math.sin(st.clock * 3) * 14; if (i === 1) x = 130; } // klappar på magen
      if (drag) { x = q * 150; y = 330; } if (eat && (eat.id === 'fly' || eat.food.liquid || eat.bites < 4)) { x = q * 50; y = foodY(eat) + 14; } if (out && out.p < .55) { x = q * 205; y = 470 + Math.sin(st.clock * 30) * 3; } if (joy) { x = q * (225 + Math.sin(st.clock * 11) * 26); y = 150; }
      hands[i].x = lerp(hands[i].x, x, 1 - Math.exp(-8 * dt)); hands[i].y = lerp(hands[i].y, y, 1 - Math.exp(-8 * dt));
    }
    if (peek && (peek.t += dt) > 7) peek = null;
  }
  const foodY = m => m.food.liquid ? body.mouth.y + 46 : body.mouth.y - (CUT[Math.min(m.bites, 3)] - 120) * .5 * CS;

  // ---- Trädgården
  const burst = (q, n) => { for (let i = 0; i < n; i++) puffs.push({ x: q.x, y: q.y - 20, vx: rnd(-160, 160), vy: rnd(-260, -40), g: 380, r: rnd(4, 9), life: 1.1, max: 1.1, col: pick(Object.values(NUT)) }); };
  // Läget räknas ut från skärmens bredd, så att alla växter syns på både mobil och dator.
  function place(q) {
    const L = cx / s0 - 34, R = (W - cx) / s0 - 34, small = W < 620 && body.id === 'human'; q.k = small ? .62 : 1; q.y = 1008 + q.row * 27;
    if (body.wide) q.x = lerp(-L, R, (q.u + 1) / 2); else { const a = small ? 120 : 200, sd = q.u < 0 ? -1 : 1; q.x = sd * lerp(a, Math.max(a + 40, sd < 0 ? L : R), Math.abs(q.u)); } return q;
  }
  function plantPos(m) { const q = place({ ...(m.spot || { u: 0, row: 0 }) }), k = ease(span(m.p, .42, .86)); return { x: lerp(body.pot, q.x, k), y: lerp(1000, q.y, k) - Math.sin(k * Math.PI) * 330, g: .28 * ease(span(m.p, 0, .36)), s: lerp(1.5, q.k, k) }; }

  // ---- Ritning
  function moveCam(dt) {
    const m = follow, zf = body.wide ? (s0 < .55 ? 2.3 : 1) : W < 620 ? .55 : side ? 1.7 : .8; let f = m && !drag && !joy ? body.focus[m.id] : null; if (peek) f = null; const z = f ? 1 + (f[2] - 1) * zf * (calm.matches ? 0 : 1) : 1, k = 1 - Math.exp(-dt * 2.2);
    cam.z = lerp(cam.z, z, k); const off = z > 1.01, y = off ? Math.min(f[1], 1100 - (AH - cy) / (s0 * z)) : baseY(); cam.x = lerp(cam.x, off ? f[0] : 0, k); cam.y = lerp(cam.y, body.id === 'human' && off ? Math.max(y, Math.min(-60 + cy / (s0 * z), 1100 - (AH - cy) / (s0 * z))) : y, k); enterX = lerp(enterX, 0, 1 - Math.exp(-dt * 5)); const T = tucked ? { x: W - 56, y: 46, r: 24 } : lens; for (const q in T) seen[q] = lerp(seen[q], T[q], 1 - Math.exp(-dt * 9));
  }
  function draw() {
    const s = scale(), t = st.clock, base = Math.min(AH + 40, lerp(cy + (1000 - baseY()) * s0, toS(0, 1000).y, .3)); c.setTransform(cv.dpr, 0, 0, cv.dpr, 0, 0);
    World.back(c, { W, H: AH, t, g: green, day: st.day, base, pan: cam.x });
    c.save(); c.translate(cx - cam.x * s, cy - cam.y * s); c.scale(s, s);
    const a = toW(0, 0), b = toW(W, AH), P = Garden.list; P.forEach(place); World.ground(c, { g: green, t, plants: P }, a.x - 20, b.x + 20, Math.max(b.y, 1200));
    for (const q of [...P].sort((p, q) => p.y - q.y)) { q.pop = Math.max(0, (q.pop || 0) - .016); const w = 1 + Math.sin(q.pop * 22) * q.pop * .3; at(c, q.x, q.y, [q.k * w, q.k * (2 - w)], 0, () => World.grown(c, q.f, q.g, Garden.size(q), t + q.seed)); if (q.g < 1 && !st.meals.length && hash(Math.floor(t * 3) + q.seed) > .75) nut(c, 'vit', q.x + Math.sin(t * 5 + q.seed) * 22, q.y - 40 - (t * 60 + q.seed) % 60, 5, t); }
    for (const q of Garden.seeds) { place(q.p); const k = q.t, x = lerp(q.from.x, q.p.x, k), y = lerp(q.from.y - 90, q.p.y, k * k) - Math.sin(k * Math.PI) * 60; at(c, x, y, 1.1, Math.sin(t * 9) * .5, () => { oval(c, 0, 0, 7, 10, '#a8683a', 3.5); line(c, [[0, -9], [0, -20]], 3, INK); for (const e of [-.7, 0, .7]) line(c, [[0, -20], [Math.sin(e) * 13, -20 - Math.cos(e) * 10]], 3, '#fffaf0'); }); }
    const pot = body.pot; c.save(); c.translate(enterX, 0);
    c.fillStyle = 'rgba(28,30,40,.25)'; c.beginPath(); c.ellipse(pot / 8, 1064, pot ? 420 : 200, 20, 0, 0, TAU); c.fill();
    at(c, pot, 0, 1, 0, () => World.pot(c, false)); const sq = st.squint && !joy ? Math.sin(t * 34) * 2 : 0, hop = joy ? Math.abs(Math.sin(t * 8)) * 16 : 0, mess = World[body.mess || (pot ? 'pat' : 'poop')];
    if (pot) { c.save(); c.translate(sq, -hop); body.draw(c, st); c.restore(); }
    // Det som kommer ut
    for (const m of st.meals) {
      if (m.id === 'out') {
        if (body.pee && m.p > .08 && m.p < .62) { const u = span(m.p, .08, .16); c.beginPath(); c.moveTo(body.pee.x, body.pee.y); c.quadraticCurveTo(body.pee.cx, body.pee.cy, pot - 24, lerp(body.pee.y, 1000, u)); c.strokeStyle = st.pee; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); }
        if (!m.food.liquid && m.p > .3) mess(c, lerp(body.out.x, pot + 6, span(m.p, pot ? .45 : .55, .72)), lerp(body.out.y, 970, span(m.p, .3, .72) ** 2), ease(span(m.p, .28, .5)) * (1 + (m.p > .72 ? Math.sin(m.p * 60) * .08 * (1 - span(m.p, .72, .95)) : 0)), m.food, st.clock);
      }
      if (m.id === 'grow' && !m.food.liquid && m.p < .3) mess(c, pot + 6, 970 + m.p * 200, 1 - span(m.p, .05, .3) * .6, m.food, st.clock);
      if (m.id === 'grow' && m.p < .42) { const q = plantPos(m); at(c, q.x, q.y, q.s, 0, () => World.grown(c, m.food, q.g, 1, t)); }
    }
    at(c, pot, 0, 1, 0, () => World.pot(c, true));
    c.save(); c.translate(sq, -hop); if (!pot) body.draw(c, st);
    for (const b of bits) { const i = Math.min(b.pts.length - 2, Math.floor(b.t)), k = ease(b.t - i), A = b.pts[i], B = b.pts[i + 1], x = lerp(A[0], B[0], k) + Math.sin(k * 3.14) * (i % 2 ? 14 : -14), y = lerp(A[1], B[1], k); if (b.kid && i === b.pts.length - 2) dot(c, x, y, 6, st.pee, 2.5); else nut(c, b.type, x, y, 7.5, b.t * 3); }
    const eat = st.meals.find(m => m.id === 'fly' || m.id === 'chew');
    if (eat) {
      const f = eat.food, k = eat.id === 'fly' ? ease(eat.p) : 1, x = lerp(eat.from.x, body.mouth.x, k), y = lerp(eat.from.y, foodY(eat), k) - Math.sin(k * Math.PI) * 60;
      const drop = span(eat.p, .6, .78), show = eat.id === 'fly' || eat.bites < 4;
      if (f.liquid) { if (eat.id === 'fly' || eat.p < .92) at(c, x, y, 1.15, eat.id === 'chew' ? Math.sin(st.clock * 3) * .05 : 0, () => f.draw(c, 1 - span(eat.p, .1, .85) * (eat.id === 'chew'))); }
      else { if (f.core && body.hands && eat.id === 'chew' && drop < 1) at(c, x - drop * 190, y + (show ? 0 : drop * drop * 800), CS, -drop * 5, () => f.core(c)); if (show) c.drawImage(eat.cv, x - 60 * CS, y - 60 * CS, 120 * CS, 120 * CS); }
    }
    if (body.hands) { body.arm(c, -1, hands[0], st.energy); body.arm(c, 1, hands[1], st.energy); } c.restore(); c.restore();
    for (const m of st.meals) if (m.id === 'grow' && m.p >= .42 && !m.planted) { const q = plantPos(m); at(c, q.x, q.y, q.s, Math.sin(m.p * 30) * .1, () => World.grown(c, m.food, q.g, lerp(1, Garden.size({ f: m.food }), span(m.p, .42, .86)), t)); }
    for (const q of puffs) { c.globalAlpha = clamp(q.life / q.max * 1.4) * (q.g < 0 ? .7 : 1); dot(c, q.x, q.y, q.r * (q.g < 0 ? 1.6 - q.life / q.max * .6 : 1), q.col, q.g < 0 ? 0 : 2); } c.globalAlpha = 1;
    if (!st.meals.length && !joy && !drag && Math.abs(enterX) < 20) { const f = wish(), y = Math.sin(t * 2) * 5, B = bub(); for (const [x, Y, r] of B.d) dot(c, x, Y + y, r, '#fffaf0', 4); dot(c, B.x, B.y + y, 56, '#fffaf0', 6); at(c, B.x, B.y + y, .82, Math.sin(t * 3) * .12, () => f.draw(c)); }
    c.restore(); drawLens();
  }
  
  const bub = () => body.id === 'human' && W < 620 ? { x: 300, y: 392, d: [[158, 262, 7], [208, 305, 11]] } : body.bubble;
  const menu = () => body.foods.map(id => FOODS.find(f => f.id === id));
  const wish = () => { const l = menu().filter(f => !Garden.has(f)), a = l.length ? l : menu(); return a[Math.floor(st.clock / 4) % a.length]; };

  function drawLens() {
    const { x, y, r } = seen, m = follow; let id = 'idle', p = 0, f = FOODS[0], home = body.organs.find(o => ['stomach', 'rumen', body.home].includes(o.id)), from = toS(home.x, home.y);
    if (peek) { id = peek.lens; p = (peek.t / 7) % 1; f = m ? m.food : peek.food; from = toS(peek.x, peek.y); } else if (m) { id = m.id; p = m.id === 'out' ? 0 : m.p; f = m.food; const q = body.spot(m); from = toS(q.x, q.y); }
    // Ljuskägla från platsen i kroppen till luppen
    const d = Math.hypot(x - from.x, y - from.y), a = Math.atan2(y - from.y, x - from.x), q = Math.acos(clamp((r - 9) / d, -1, 1)); if (d > r && !tucked) { c.beginPath(); c.moveTo(from.x, from.y); c.lineTo(x + Math.cos(a + Math.PI - q) * r, y + Math.sin(a + Math.PI - q) * r); c.lineTo(x + Math.cos(a + Math.PI + q) * r, y + Math.sin(a + Math.PI + q) * r); c.closePath(); c.fillStyle = 'rgba(255,246,200,.26)'; c.fill(); c.strokeStyle = 'rgba(255,250,225,.75)'; c.lineWidth = 2; c.stroke(); if (!m || peek || !['out', 'grow'].includes(m.id)) { c.beginPath(); c.arc(from.x, from.y, 11 + Math.sin(st.clock * 5) * 2, 0, TAU); c.strokeStyle = '#fffbe0'; c.lineWidth = 4; c.stroke(); } }
    const k = r / 100; if (W >= 620 || tucked) at(c, x, y, k, .75, () => { box(c, 104, -13, 74, 26, 10, '#8a3f45', 5); box(c, 100, -17, 14, 34, 4, '#d9a441', 4); });
    dot(c, x, y, r * 1.12, '#d9a441', 5 * k); at(c, x, y, k, 0, () => { c.save(); c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.clip(); (Lens[body.lens?.[id] || id] || Lens.idle)(c, st.clock, p, f, st); c.restore(); dot(c, 0, 0, 100, 0, 5); c.beginPath(); c.arc(0, 0, 89, 3.5, 4.4); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); for (let i = 0; i < 8; i++) dot(c, Math.cos(i * TAU / 8 + .4) * 106, Math.sin(i * TAU / 8 + .4) * 106, 3, '#8a6424', 1.5); });
    // Krysset visar att ett tryck gömmer luppen
    if (!tucked) { const K = Math.max(13, 13 * Math.min(k, 1.5)), kx = x - r * .8, ky = y + r * .8, e = K * .36; dot(c, kx, ky, K, '#fffaf0', 4); line(c, [[kx - e, ky - e], [kx + e, ky + e]], 4, INK); line(c, [[kx + e, ky - e], [kx - e, ky + e]], 4, INK); }
  }

  // ---- Matbandet
  const row = $('foods');
  const badges = () => menu().forEach(f => $('f-' + f.id).classList.toggle('grown', Garden.has(f)));
  const ghost = $('ghost');
  function buildBelt() {
  row.innerHTML = menu().map(f => `<li><button type="button" id="f-${f.id}" aria-label="${f.name}"><canvas width="176" height="176"></canvas><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22V11M12 13C4 13 3 7 3 4c6 0 9 3 9 9Zm0-2c0-6 3-8 9-8 0 5-3 8-9 8Z"/></svg></button></li>`).join('');
  row.scrollTo(0, 0); menu().forEach(f => {
    const b = $('f-' + f.id), g = b.firstChild.getContext('2d'); g.translate(88, 88); g.scale(1.5, 1.5); f.draw(g); let down = null, skip = false;
    const nope = () => b.animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '0deg' }], 260);
    b.onpointerdown = e => { Sound.wake(); down = { x: e.clientX, y: e.clientY }; skip = false; };
    b.onpointermove = e => {
      if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!drag && Math.hypot(dx, dy) > 9 && (e.pointerType === 'mouse' || (side ? Math.abs(dx) > Math.abs(dy) : Math.abs(dy) > Math.abs(dx)))) { b.setPointerCapture(e.pointerId); drag = { food: f }; const q = ghost.getContext('2d'); q.clearRect(0, 0, 176, 176); q.drawImage(b.firstChild, 0, 0); ghost.hidden = false; b.classList.add('held'); }
      if (drag) { drag.x = e.clientX; drag.y = e.clientY; ghost.style.translate = `${e.clientX - 58}px ${e.clientY - 58}px`; }
    };
    const end = (e, ok) => { if (drag && down) { skip = true; ghost.hidden = true; b.classList.remove('held'); drag = null; if (ok && e.clientY < AH && e.clientX < W && !feed(f, e.clientX, e.clientY)) nope(); } down = null; pointer = null; Sound.wake(); };
    b.onpointerup = e => end(e, true); b.onpointercancel = e => end(e, false);
    b.onclick = () => { if (skip) { skip = false; return; } Sound.wake(); const r = b.getBoundingClientRect(); if (!feed(f, side ? W : r.x + r.width / 2, side ? r.y + 30 : AH)) nope(); };
  });
  badges();
  }

  // ---- Peka på organ
  // Fingrar är bredare än små organ: välj det närmaste inom minst 26 px.
  const hit = (x, y) => { const q = toW(x, y); let best = null, d = 1; for (const o of body.organs) { const k = Math.hypot(o.x - q.x, o.y - q.y) / Math.max(o.r, 26 / scale()); if (k < d) { d = k; best = o; } } return best; };
  function squirtMilk() { Sound.squirt(); if ((st.milk || 0) < .15) return; st.milk -= .12; for (let i = 0; i < 14; i++) puffs.push({ x: 188 + (i % 3 - 1) * 32, y: 946, vx: rnd(-26, 26), vy: rnd(40, 160), g: 500, r: rnd(4, 7), life: .7, max: .7, col: '#fffdf6' }); }
  function shootSilk() { Sound.noise(.25, 2600, .08, 3); if ((st.silk || 0) < .12) return; st.silk -= .1; for (let i = 0; i < 16; i++) puffs.push({ x: 414, y: 772, vx: 60 + i * 17, vy: -90 - i * 9, g: 300, r: 3.5, life: .9, max: .9, col: '#fff' }); }
  cv.onpointermove = e => { if (e.pointerType === 'mouse') { pointer = { x: e.clientX, y: e.clientY }; cv.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : ''; } };
  cv.onpointerleave = () => { pointer = null; };
  cv.onpointerdown = e => {
    Sound.wake(); const q = toW(e.clientX, e.clientY); if (!st.meals.length && Math.hypot(q.x - bub().x, q.y - bub().y) < Math.max(60, 26 / scale())) { feed(wish(), e.clientX, e.clientY); return; }
    const L = tucked ? { x: W - 50, y: 50, r: 42 } : lens; if (Math.hypot(e.clientX - L.x, e.clientY - L.y) < L.r * 1.2) { tucked = !tucked; Sound.tone(tucked ? 700 : 400, tucked ? 400 : 700, .12, 'sine', .08); return; } // ett tryck gömmer, ett tryck visar
    const o = hit(e.clientX, e.clientY); if (!o) { peek = null; return; } st.bump[o.id] = 1;
    ({ heart: () => Sound.heart(), brain: () => Sound.ping(), lung: () => Sound.noise(.6, 700, .1, .7), stomach: () => Sound.rumble(), rumen: () => Sound.rumble(), udder: squirtMilk, silk: shootSilk, fang: () => Sound.noise(.12, 3200, .12, 4), venom: () => Sound.drip(), pump: () => Sound.gulp(), branch: () => Sound.rumble(), mouth: () => Sound.crunch(1), colon: () => Sound.toot() }[o.id] || (() => Sound.bubble()))();
    const m = st.meals.find(m => m.id === o.lens || m.id === o.id); if (m) { follow = m; peek = null; } else if (o.lens) peek = { ...o, t: 0, food: pick(menu().filter(f => !f.liquid)) };
  };

  // ---- Knappar: paus, fart, ljud
  const paintButtons = () => { $('pause').dataset.on = paused; $('pause').setAttribute('aria-label', paused ? 'Spela' : 'Pausa'); $('speed').dataset.v = speed; $('speed').setAttribute('aria-label', { .5: 'Fart: långsam', 1: 'Fart: normal', 2.5: 'Fart: snabb' }[speed]); $('sound').dataset.on = Sound.on; $('sound').setAttribute('aria-label', Sound.on ? 'Stäng av ljudet' : 'Sätt på ljudet'); };
  $('pause').onclick = () => { paused = !paused; paintButtons(); }; $('speed').onclick = () => { speed = speed === 1 ? 2.5 : speed === 2.5 ? .5 : 1; paintButtons(); }; $('sound').onclick = () => { Sound.on = !Sound.on; Sound.wake(); paintButtons(); };

  // ---- Välj robot: två bilder, ingen text
  const demo = { ...st, meals: [], bump: {}, mouth: .3, smile: 1, energy: .7, vol: .3, chyme: '#cfd84f', look: { x: 0, y: 900 }, lv: null }, cards = BODIES.map(b => $('pick-' + b.id));
  function choose(open) { const d = $('choose'); if (d.hidden === !open) return; d.hidden = !open; if (open) say('Välj robot'); }
  function setBody(b) {
    choose(false); if (b !== body) { body = b; st.meals = []; bits = []; puffs = []; follow = peek = null; ask = false; st.vol = st.hot = st.kidney = st.colonWork = 0; idle = 0; hunger = 0; enterX = b.id === 'cow' ? 1400 : b.enter || -900; st.pee = b.peeCol || '#ffe15a'; resize(); cam.x = 0; cam.z = 1; cam.y = baseY(); buildBelt(); swapIcon(); }
    say(b.name); joy = 1.2; b.voice ? b.voice() : b.id === 'cow' ? (Sound.tone(170, 145, .75, 'sawtooth', .06), Sound.tone(150, 105, .5, 'sawtooth', .05, .6)) : Sound.yay();
  }
  function drawCards() {
    demo.clock = st.clock; cards.forEach((b, i) => { const g = b.firstElementChild, k = g.getContext('2d'), [x, y, h] = BODIES[i].frame, z = 400 / h; k.setTransform(1, 0, 0, 1, 0, 0); const sky = k.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, ['#e58f5c', '#7cc9d3', '#d9849c'][i]); sky.addColorStop(1, ['#f6cf86', '#e3efc0', '#fbe0c0'][i]); k.fillStyle = sky; k.fillRect(0, 0, 400, 400); k.translate(200, 200); k.scale(z, z); k.translate(-x, -y); k.fillStyle = ['#9a5a44', '#77b255', '#8a6a78'][i]; k.fillRect(-900, 1010, 1900, 900); demo.look = { x: x + Math.sin(st.clock) * 300, y: 500 }; BODIES[i].portrait(k, demo); });
  }
  // Knappen visar alla robotarnas ansikten och öppnar bildvalet.
  function swapIcon() { const k = $('swap').firstElementChild.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 120, 120); BODIES.forEach((o, i) => { const [x, y, h] = o.faceAt, [X, Y] = [[60, 36], [36, 78], [84, 78]][i]; k.save(); k.translate(X, Y); k.scale(56 / h, 56 / h); k.translate(-x, -y); o.face(k, { ...demo, bump: {}, clock: 1, look: { x, y: 2000 } }); k.restore(); }); $('swap').setAttribute('aria-label', 'Välj robot'); }
  cards.forEach((b, i) => { b.setAttribute('aria-label', BODIES[i].name); b.onclick = () => { Sound.wake(); setBody(BODIES[i]); }; });
  $('choose').onclick = e => { if (e.target === e.currentTarget) choose(false); }; $('swap').onclick = () => { Sound.wake(); choose($('choose').hidden); };

  // Sänker upplösningen lite om enheten inte hinner med.
  let slow = 0, tock = 0;
  function frame(now) {
    const raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now; if (raw < .5) slow = lerp(slow, raw, .03); if (slow > .026 && now - tock > 3000 && dprMax > 1) { dprMax = Math.max(1, Math.min(dprMax, devicePixelRatio) - .35); tock = now; slow = 0; resize(); }
    if (!paused) for (let left = dt * speed; left > 0; left -= .05) update(Math.min(.05, left)); moveCam(dt); draw(); if (!$('choose').hidden && (tick2 ^= 1)) drawCards(); requestAnimationFrame(frame);
  }
  let tick2 = 0;
  // Pekskärm: inget zoomande, inga menyer vid långtryck, och ljudet låses upp när fingret släpps (krav på iPhone/iPad).
  for (const e of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(e, x => x.preventDefault()); for (const e of ['pointerup', 'touchend']) addEventListener(e, () => Sound.wake(), { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Garden.save(); });
  addEventListener('resize', resize); resize(); cam.y = baseY(); buildBelt(); swapIcon(); paintButtons(); choose(true); requestAnimationFrame(frame);
  // För felsökning i konsolen: Eat.feed('corn'), Eat.skip(10)
  window.Eat = { st, lens: () => ({ ...lens, tucked }), body: id => setBody(BODIES.find(b => b.id === id)), choose, garden: Garden, feed: id => feed(FOODS.find(f => f.id === id), W / 2, AH), skip: s => { for (; s > 0; s -= .04) { update(.04); moveCam(.04); } } };
}
