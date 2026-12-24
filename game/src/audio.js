// Lantern Vale — tiny synthesized soundscape. No audio files: every note
// is an oscillator, started only after the player's first gesture so the
// browser's autoplay rules stay happy.

export class ValeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientTimer = 0;
  }

  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startWind();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, { type = 'sine', dur = 0.35, gain = 0.16, slide = 0, delay = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  startWind() {
    // Filtered noise, breathing slowly — the vale's weather.
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const g = this.ctx.createGain();
    g.gain.value = 0.035;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(filter).connect(g).connect(this.master);
    src.start();
    lfo.start();
  }

  step(mounted) {
    this.tone(mounted ? 82 : 118, { type: 'triangle', dur: 0.09, gain: 0.045, slide: -28 });
  }

  splash() {
    this.tone(320, { type: 'sine', dur: 0.22, gain: 0.05, slide: -190 });
  }

  pickup() {
    [659.25, 783.99, 987.77, 1318.5].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.5, gain: 0.14, delay: i * 0.09 }));
  }

  firefly() {
    this.tone(1567.98, { type: 'sine', dur: 0.4, gain: 0.09 });
    this.tone(2093, { type: 'sine', dur: 0.5, gain: 0.06, delay: 0.08 });
  }

  discover() {
    [392, 523.25, 659.25].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 0.55, gain: 0.11, delay: i * 0.11 }));
  }

  talk() {
    this.tone(440 + Math.random() * 90, { type: 'triangle', dur: 0.12, gain: 0.06 });
  }

  mount() {
    this.tone(196, { type: 'triangle', dur: 0.3, gain: 0.12, slide: 60 });
    this.tone(294, { type: 'triangle', dur: 0.35, gain: 0.1, delay: 0.12 });
  }

  bell() {
    // A struck bell is inharmonic: fundamental plus a few partials.
    const partials = [[1, 0.32], [2.02, 0.18], [2.74, 0.12], [3.76, 0.07], [5.4, 0.04]];
    for (const [mult, gain] of partials) {
      this.tone(329.63 * mult, { type: 'sine', dur: 3.4, gain });
    }
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      this.tone(f, { type: 'triangle', dur: 1.1, gain: 0.09, delay: 0.35 + i * 0.16 }));
  }

  birdsong(dt, daytime) {
    if (!this.ctx || this.muted || daytime < 0.35) return;
    this.ambientTimer -= dt;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = 2.5 + Math.random() * 5;
    const base = 1900 + Math.random() * 900;
    const notes = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < notes; i++) {
      this.tone(base + Math.random() * 500, {
        type: 'sine', dur: 0.13, gain: 0.028, slide: 420, delay: i * 0.16,
      });
    }
  }
}
