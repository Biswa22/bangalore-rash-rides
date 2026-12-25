// All sound is synthesised in the browser: engines, horns, hits and a small percussion-led tune.
const Sound = {
  ctx: null, on: true, music: true,
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const c = this.ctx; this.out = c.createGain(); this.out.gain.value = this.on ? .7 : 0; const comp = c.createDynamicsCompressor(); this.out.connect(comp); comp.connect(c.destination);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = nb;
    this.eng = { o1: c.createOscillator(), o2: c.createOscillator(), f: c.createBiquadFilter(), g: c.createGain(), lfo: c.createOscillator(), lg: c.createGain(), am: c.createGain() };
    const e = this.eng; e.o1.type = 'sawtooth'; e.o2.type = 'square'; e.f.type = 'lowpass'; e.g.gain.value = 0; e.o1.connect(e.f); e.o2.connect(e.f); e.f.connect(e.am); e.am.connect(e.g); e.g.connect(this.out); e.lfo.type = 'square'; e.lfo.connect(e.lg); e.lg.connect(e.am.gain); e.o1.start(); e.o2.start(); e.lfo.start();
    this.hg = c.createGain(); this.hg.gain.value = 0; this.hg.connect(this.out); this.h1 = c.createOscillator(); this.h2 = c.createOscillator(); for (const h of [this.h1, this.h2]) { h.type = 'square'; h.connect(this.hg); h.start(); }
    this.mg = c.createGain(); this.mg.gain.value = .32; this.mg.connect(this.out); this.next = c.currentTime + .1; this.step = 0;
  },
  mute(v) { this.on = !v; if (this.ctx) this.out.gain.setTargetAtTime(v ? 0 : .7, this.ctx.currentTime, .03); },
  engine(kind, v, gas, run) {
    if (!this.ctx) return; const t = this.ctx.currentTime, e = this.eng, p = { auto: [46, 1.5, .5, 700], car: [38, 2, .12, 480], bike: [58, 2, .22, 900] }[kind], r = p[0] + (v * 3.1) % 60 + v * 1.7;
    e.o1.frequency.setTargetAtTime(r, t, .05); e.o2.frequency.setTargetAtTime(r / 2, t, .05); e.f.frequency.setTargetAtTime(p[3] + v * 22 + gas * 350, t, .06);
    e.lfo.frequency.setTargetAtTime(9 + v * .55, t, .05); e.lg.gain.value = p[2]; e.am.gain.value = 1 - p[2] / 2; e.g.gain.setTargetAtTime(run ? .055 + gas * .035 : 0, t, .08);
  },
  horn(kind, on) { if (!this.ctx) return; const f = { auto: [610, 640], car: [415, 520], bike: [480, 560] }[kind], t = this.ctx.currentTime; this.h1.frequency.value = f[0]; this.h2.frequency.value = f[1]; this.hg.gain.setTargetAtTime(on ? .075 : 0, t, .012); },
  tone(f, len, type = 'square', vol = .2, to = f, at = 0, dest = this.out) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(dest); o.start(t); o.stop(t + len); },
  hiss(len, freq, vol = .3, at = 0, dest = this.out, type = 'bandpass') { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5, len); },
  play(n) {
    if (!this.ctx) return;
    ({ hit: () => { this.hiss(.12, 900, .7); this.tone(170, .16, 'sine', .6, 60); }, swing: () => this.hiss(.13, 1700, .22), crash: () => { this.hiss(.5, 500, .9, 0, this.out, 'lowpass'); this.hiss(.35, 3200, .35, .03); this.tone(90, .35, 'sine', .7, 35); }, bump: () => this.tone(95, .15, 'sine', .5, 45),
      coin: () => { this.tone(990, .08, 'square', .1); this.tone(1480, .2, 'square', .1, 1480, .07); }, near: () => this.hiss(.2, 2600, .16), boost: () => { this.hiss(.7, 1300, .3); this.tone(180, .6, 'sawtooth', .1, 620); }, ko: () => { this.tone(520, .1, 'square', .16); this.tone(660, .1, 'square', .16, 660, .1); this.tone(880, .3, 'square', .16, 880, .2); },
      fare: () => [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .2, 'triangle', .3, f, i * .09)), bad: () => { this.tone(240, .22, 'sawtooth', .16, 150); this.tone(170, .4, 'sawtooth', .16, 90, .18); }, tick: () => this.tone(1200, .05, 'square', .09), door: () => { this.tone(130, .1, 'sine', .5, 60); this.hiss(.06, 700, .4); }, moo: () => this.tone(170, .8, 'sawtooth', .16, 115), whistle: () => { this.tone(2300, .16, 'square', .07, 2350); this.tone(2300, .4, 'square', .07, 2250, .22); } })[n]?.();
  },
  tick(playing) {
    if (!this.ctx || !this.music || !playing || !this.on) { if (this.ctx) this.next = this.ctx.currentTime + .1; return; }
    const S = 60 / 124 / 4, t0 = this.ctx.currentTime; if (this.next < t0) this.next = t0 + .05;
    while (this.next < t0 + .2) {
      const s = this.step, a = this.next - t0, q = s % 16, bar = (s >> 4) % 8;
      if ([0, 6, 8, 11, 14].includes(q)) this.tone(150, .14, 'sine', .75, 55, a, this.mg);
      if ([3, 4, 7, 10, 12, 15].includes(q)) { this.tone(q % 2 ? 420 : 330, .07, 'sine', .4, 260, a, this.mg); this.hiss(.03, 2400, .22, a, this.mg); }
      if (q % 4 === 2) this.hiss(.05, 7000, .2, a, this.mg, 'highpass');
      const root = [98, 98, 131, 98, 147, 131, 98, 110][bar]; if ([0, 3, 6, 10, 12].includes(q)) this.tone(root, .2, 'sawtooth', .2, root, a, this.mg);
      const sc = [392, 440, 494, 587, 659, 784, 880], tune = ['0.2.3.4.3.2.1.0.', '....4.5.4.3.2...', '3.33.4.5.6.5.4.3', '2...1.2.0.......'][(s >> 4) % 4], ch = tune[q];
      if ((s >> 6) % 3 && ch !== '.') this.tone(sc[+ch], .17, 'square', .1, sc[+ch], a, this.mg);
      this.next += S; this.step++;
    }
  },
};
