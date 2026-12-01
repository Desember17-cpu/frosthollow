// DUSKPINE — original WebAudio synth: wood cracks, bear snorts, dusk
// birdsong, fire crackle. All generated in code; no audio assets.
export class Sfx {
  constructor() { this.ctx = null; this.master = null; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
  }
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur, vol, freq) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t);
  }
  chop() { this.noise(0.09, 0.5, 900); this.tone(140, 0.08, 'square', 0.15, 70); }
  crack() { this.noise(0.22, 0.7, 500); this.tone(90, 0.25, 'sawtooth', 0.2, 40); }
  pick() { this.tone(660, 0.09, 'sine', 0.25, 990); }
  craft() { this.tone(330, 0.12, 'triangle', 0.3, 495); this.noise(0.1, 0.2, 1400); }
  snort() { this.noise(0.3, 0.6, 220); this.tone(70, 0.3, 'sawtooth', 0.25, 45); }
  hurt() { this.tone(220, 0.2, 'square', 0.3, 110); }
  bird() { const f = 1800 + (Math.floor(performance.now() / 137) % 5) * 160; this.tone(f, 0.12, 'sine', 0.1, f * 1.3); }
  fire() { this.noise(0.15, 0.12, 700); }
}
