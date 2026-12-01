/**
 * Bộ tổng hợp âm thanh thuần Web Audio (không cần file MP3/WAV ngoài).
 * Tạo tiếng bước chân theo mặt đất, tiếng lật giấy, gió/sóng biển nhẹ và chuông khám phá.
 */
export type Surface = 'grass' | 'dirt' | 'stone' | 'sand' | 'wood';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private ambGain: GainNode | null = null;
  private ambFilter: BiquadFilterNode | null = null;
  private enabled = true;
  private volume = 0.65;
  private hidden = typeof document !== 'undefined' ? document.hidden : false;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.hidden = document.hidden;
        this.syncGain();
      });
    }
  }

  unlock() {
    if (typeof AudioContext === 'undefined') return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      this.noiseBuf = this.makeNoise(2.0);
      this.startAmbient();
      this.syncGain();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  setConfig(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    this.syncGain();
  }

  private syncGain() {
    if (!this.ctx || !this.master) return;
    const target = this.enabled && !this.hidden ? this.volume * 0.75 : 0;
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
  }

  private makeNoise(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.08 * white) / 1.08;
      ch[i] = white * 0.6 + last * 0.8;
    }
    return buf;
  }

  private startAmbient() {
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.025;

    // LFO chậm mô phỏng nhịp sóng vỗ và gió nhẹ
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoDepth = this.ctx.createGain();
    lfoDepth.gain.value = 140;
    lfo.connect(lfoDepth);
    lfoDepth.connect(filter.frequency);
    lfo.start();

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();

    this.ambFilter = filter;
    this.ambGain = gain;
  }

  updateAmbient(shoreFactor: number, nightFactor: number) {
    if (!this.ctx || !this.ambGain || !this.ambFilter) return;
    const t = this.ctx.currentTime;
    const level = 0.018 + shoreFactor * 0.042 + nightFactor * 0.008;
    const freq = 260 + shoreFactor * 280 - nightFactor * 60;
    this.ambGain.gain.setTargetAtTime(level, t, 0.25);
    this.ambFilter.frequency.setTargetAtTime(freq, t, 0.25);
  }

  step(surface: Surface) {
    if (!this.ctx || !this.master || !this.noiseBuf || !this.enabled || this.hidden) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const off = Math.random() * 1.4;

    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    const jitter = 0.92 + Math.random() * 0.16;

    if (surface === 'stone') {
      filter.type = 'bandpass';
      filter.frequency.value = 1100 * jitter;
      filter.Q.value = 2.4;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    } else if (surface === 'sand') {
      filter.type = 'bandpass';
      filter.frequency.value = 1900 * jitter;
      filter.Q.value = 1.0;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
    } else if (surface === 'dirt') {
      filter.type = 'bandpass';
      filter.frequency.value = 540 * jitter;
      filter.Q.value = 1.3;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    } else if (surface === 'wood') {
      filter.type = 'bandpass';
      filter.frequency.value = 720 * jitter;
      filter.Q.value = 2.8;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.10, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.052);
    } else {
      filter.type = 'bandpass';
      filter.frequency.value = 1350 * jitter;
      filter.Q.value = 1.1;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    }

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t, off, 0.12);
  }

  paper(open: boolean) {
    if (!this.ctx || !this.master || !this.noiseBuf || !this.enabled || this.hidden) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(open ? 1200 : 2300, t);
    filter.frequency.exponentialRampToValueAtTime(open ? 2800 : 950, t + 0.11);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.13, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t, Math.random() * 1.2, 0.15);
  }

  click() {
    if (!this.ctx || !this.master || !this.enabled || this.hidden) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.03);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.04);
  }

  private tone(freq: number, delay: number, dur: number, vol = 0.085) {
    if (!this.ctx || !this.master || !this.enabled || this.hidden) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  discover() {
    // Ngũ cung dịu: C5 -> E5 -> G5
    this.tone(523.25, 0, 0.28, 0.08);
    this.tone(659.25, 0.08, 0.34, 0.085);
    this.tone(783.99, 0.17, 0.48, 0.09);
  }

  complete() {
    // Hợp âm chúc mừng: C5 -> E5 -> G5 -> A5 -> C6
    const notes = [523.25, 659.25, 783.99, 880.0, 1046.5];
    notes.forEach((f, i) => this.tone(f, i * 0.09, 0.62, 0.095));
  }

  roar() {
    if (!this.ctx || !this.master || !this.enabled || this.hidden) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(72, t + 0.38);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, t);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.44);
  }

  splat() {
    if (!this.ctx || !this.master || !this.noiseBuf || !this.enabled || this.hidden) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.16);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.13, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.2);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(320, t + 0.15);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.12, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(f);
    f.connect(ng);
    ng.connect(this.master);
    src.start(t, 0.2, 0.18);
  }

  doorShut() {
    if (!this.ctx || !this.master || !this.noiseBuf || !this.enabled || this.hidden) return;
    const t = this.ctx.currentTime;
    // 2 nhịp "cộp - cạch!" đóng cửa gỗ
    for (const [delay, freq, amp] of [
      [0, 320, 0.15],
      [0.085, 860, 0.12],
    ] as const) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq;
      f.Q.value = 2.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t + delay);
      g.gain.linearRampToValueAtTime(amp, t + delay + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.085);
      src.connect(f);
      f.connect(g);
      g.connect(this.master);
      src.start(t + delay, 0.1, 0.1);
    }
  }

  doorOpen() {
    if (!this.ctx || !this.master || !this.noiseBuf || !this.enabled || this.hidden) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(420, t);
    f.frequency.exponentialRampToValueAtTime(980, t + 0.12);
    f.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t, 0.3, 0.16);
  }
}
