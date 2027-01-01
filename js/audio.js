// Mesin audio WebAudio: sintesis senar Karplus-Strong, strum, klik, nada referensi.

import { strumPlan } from './humanize.js';
import { masterGain, normalizeVolume } from './volume.js';

const VOLUME_KEY = 'azunyan-paw-studio:volume';

function loadVolume() {
  try {
    return normalizeVolume(JSON.parse(localStorage.getItem(VOLUME_KEY)));
  } catch {
    return normalizeVolume(null);
  }
}

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bufferCache = new Map();
    this.volumeState = loadVolume();
  }

  get volume() {
    return this.volumeState.volume;
  }

  get muted() {
    return this.volumeState.muted;
  }

  /** Atur volume master dan mute, simpan, lalu terapkan gain-nya halus. */
  setVolume(volume, muted) {
    this.volumeState = normalizeVolume({ volume, muted });
    try {
      localStorage.setItem(VOLUME_KEY, JSON.stringify(this.volumeState));
    } catch {
      // Penyimpanan tidak tersedia; volume tetap berlaku sesi ini.
    }
    if (this.master) {
      // Ramp pendek supaya perubahan gain tidak bunyi klik.
      this.master.gain.setTargetAtTime(masterGain(this.volumeState), this.ctx.currentTime, 0.03);
    }
    return this.volumeState;
  }

  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error('WebAudio tidak didukung browser ini.');
      this.ctx = new Ctx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.ratio.value = 6;
      this.master = this.ctx.createGain();
      this.master.gain.value = masterGain(this.volumeState);
      this.master.connect(compressor).connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  get now() {
    return this.ensure().currentTime;
  }

  /** Buffer senar hasil sintesis Karplus-Strong, di-cache per frekuensi. */
  stringBuffer(freq) {
    const key = Math.round(freq * 10);
    if (this.bufferCache.has(key)) return this.bufferCache.get(key);
    const ctx = this.ensure();
    const sampleRate = ctx.sampleRate;
    const duration = 2.8;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const period = Math.max(2, Math.round(sampleRate / freq));
    const ring = new Float32Array(period);
    for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
    // Damping sedikit bergantung frekuensi: nada rendah berdering lebih lama.
    const damping = freq < 150 ? 0.9965 : freq < 400 ? 0.995 : 0.992;
    let idx = 0;
    for (let i = 0; i < length; i++) {
      const current = ring[idx];
      const next = ring[(idx + 1) % period];
      const value = damping * 0.5 * (current + next);
      ring[idx] = value;
      data[i] = current;
      idx = (idx + 1) % period;
    }
    // Fade-out halus di ujung agar tidak klik.
    const fade = Math.floor(sampleRate * 0.05);
    for (let i = 0; i < fade; i++) data[length - 1 - i] *= i / fade;
    this.bufferCache.set(key, buffer);
    return buffer;
  }

  /** Petik satu nada. */
  pluck(freq, { when = 0, velocity = 0.9 } = {}) {
    const ctx = this.ensure();
    const source = ctx.createBufferSource();
    source.buffer = this.stringBuffer(freq);
    const gain = ctx.createGain();
    gain.gain.value = velocity;
    // Sedikit lowpass supaya bunyinya hangat, bukan menusuk.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(6500, freq * 14);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(when || ctx.currentTime);
    return source;
  }

  /** Strum sekumpulan frekuensi, timing dan velocity per senar sedikit hidup. */
  strum(freqs, { direction = 'down', spreadMs = 42, velocity = 0.8 } = {}) {
    const start = this.now;
    const ordered = direction === 'down' ? freqs : [...freqs].reverse();
    const plan = strumPlan(ordered.length, { spreadMs, velocity });
    ordered.forEach((freq, i) => {
      this.pluck(freq, { when: start + plan[i].atMs / 1000, velocity: plan[i].velocity });
    });
  }

  /** Nada referensi sinus lembut untuk tuner. */
  tone(freq, { duration = 1.6, when = 0 } = {}) {
    const ctx = this.ensure();
    const t = when || ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const harmonic = ctx.createOscillator();
    harmonic.type = 'triangle';
    harmonic.frequency.value = freq * 2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.22, t + 0.03);
    gain.gain.setValueAtTime(0.22, t + duration - 0.25);
    gain.gain.linearRampToValueAtTime(0, t + duration);
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.25;
    osc.connect(gain);
    harmonic.connect(harmonicGain).connect(gain);
    gain.connect(this.master);
    osc.start(t); harmonic.start(t);
    osc.stop(t + duration); harmonic.stop(t + duration);
  }

  /** Klik metronome; aksen lebih tinggi dan keras. */
  click({ accent = false, when = 0 } = {}) {
    const ctx = this.ensure();
    const t = when || ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = accent ? 1568 : 1046;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.28 : 0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.08);
  }
}

export const audio = new AudioEngine();
