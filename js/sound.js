// Alla ljud görs direkt i webbläsaren, inga ljudfiler.
const Sound = {
  on: true, ac: null,
  wake() {
    try { this.ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (this.ac.state === 'suspended') this.ac.resume().catch(() => {}); } catch { /* inget ljud */ }
  },
  tone(f0, f1, d, type = 'sine', v = .12, wait = 0) {
    if (!this.on || !this.ac) return; const a = this.ac, t = a.currentTime + wait, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
  },
  noise(d, freq, v = .15, q = 1, wait = 0) {
    if (!this.on || !this.ac) return; const a = this.ac, t = a.currentTime + wait;
    if (!this.buf) { this.buf = a.createBuffer(1, a.sampleRate, a.sampleRate); const b = this.buf.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(a.destination); s.start(t, Math.random() * .5, d);
  },
  crunch(hard) { this.noise(.09, hard ? 2600 : 900, .3, .8); this.noise(.07, hard ? 1800 : 600, .2, .8, .05); },
  gulp() { this.tone(420, 110, .16, 'sine', .22); this.tone(150, 330, .1, 'sine', .14, .15); },
  bubble() { const f = rnd(180, 420); this.tone(f, f * 1.9, .1, 'sine', .06); },
  rumble() { this.tone(90, 55, .5, 'triangle', .14); this.tone(70, 105, .4, 'triangle', .1, .3); },
  squirt() { this.noise(.18, 1500, .07, 3); this.tone(700, 300, .15, 'sine', .05); },
  ping() { this.tone([523, 587, 659, 784, 880, 1047][rnd(6) | 0], 540, .22, 'triangle', .045); },
  toot() { if (!this.on || !this.ac) return; for (let i = 0; i < 7; i++) this.tone(rnd(95, 130), rnd(70, 90), .08, 'sawtooth', .07, i * .06); },
  plop() { this.tone(300, 85, .14, 'sine', .28); this.noise(.1, 420, .14, 1, .06); },
  drip() { this.tone(900, 1500, .06, 'sine', .04); },
  grow() { [392, 494, 587, 784, 988].forEach((f, i) => this.tone(f, f, .28, 'triangle', .09, i * .09)); },
  yay() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, f, .22, 'square', .035, i * .11)); },
  no() { this.tone(240, 180, .14, 'triangle', .1); },
  heart() { this.tone(75, 45, .12, 'sine', .3); this.tone(65, 40, .12, 'sine', .22, .18); },
};
