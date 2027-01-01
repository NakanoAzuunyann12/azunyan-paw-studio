// Mesin audio WebAudio: sintesis senar Karplus-Strong, strum, klik, nada referensi.

import { strumPlan } from './humanize.js';
import { normalizePreset, presetById } from './presets.js';
import { masterGain, normalizeVolume } from './volume.js';
import { articulationPlan, getArticulation } from './articulation.js';

const VOLUME_KEY = 'azunyan-paw-studio:volume';
const PRESET_KEY = 'azunyan-paw-studio:preset';

function loadVolume() {
  try {
    return normalizeVolume(JSON.parse(localStorage.getItem(VOLUME_KEY)));
  } catch {
    return normalizeVolume(null);
  }
}

function loadPreset() {
  try {
    return normalizePreset(localStorage.getItem(PRESET_KEY));
  } catch {
    return normalizePreset(null);
  }
}

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.bufferCache = new Map();
    this.volumeState = loadVolume();
    this.presetId = loadPreset();
    this.fxInput = null;
    this.fxNodes = null;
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

  get preset() {
    return this.presetId;
  }

  /** Ganti preset bunyi, simpan, lalu terapkan ke rantai efek bila sudah dibangun. */
  setPreset(id) {
    this.presetId = normalizePreset(id);
    try {
      localStorage.setItem(PRESET_KEY, this.presetId);
    } catch {
      // Penyimpanan tidak tersedia; preset tetap berlaku sesi ini.
    }
    if (this.fxNodes) this.applyPreset();
    return this.presetId;
  }

  /** Terapkan parameter preset aktif ke node efek dengan ramp pendek. */
  applyPreset() {
    const preset = presetById(this.presetId);
    const nodes = this.fxNodes;
    const now = this.ctx.currentTime;
    const curve = new Float32Array(256);
    const amount = 1 + preset.drive * 24;
    for (let i = 0; i < curve.length; i += 1) {
      const x = (i / (curve.length - 1)) * 2 - 1;
      curve[i] = Math.tanh(amount * x) / Math.tanh(amount);
    }
    nodes.shaper.curve = curve;
    nodes.tone.frequency.setTargetAtTime(preset.toneHz, now, 0.03);
    nodes.chorusDepth.gain.setTargetAtTime(preset.chorus * 0.004, now, 0.03);
    nodes.delay.delayTime.setTargetAtTime(preset.delayMs / 1000, now, 0.03);
    nodes.delayMix.gain.setTargetAtTime(preset.delayMix, now, 0.03);
    nodes.reverbMix.gain.setTargetAtTime(preset.reverbMix, now, 0.03);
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
      this.buildFxChain();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  /** Rantai efek sebelum master: drive, tone, lalu chorus, delay, dan reverb sebagai kiriman paralel. Volume dan mute tetap pengendali terakhir. */
  buildFxChain() {
    const ctx = this.ctx;
    const fxInput = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    fxInput.connect(shaper).connect(tone).connect(this.master);

    const chorusDelay = ctx.createDelay(0.05);
    chorusDelay.delayTime.value = 0.018;
    const chorusLfo = ctx.createOscillator();
    chorusLfo.frequency.value = 0.6;
    const chorusDepth = ctx.createGain();
    chorusLfo.connect(chorusDepth).connect(chorusDelay.delayTime);
    const chorusMix = ctx.createGain();
    chorusMix.gain.value = 0.5;
    tone.connect(chorusDelay).connect(chorusMix).connect(this.master);
    chorusLfo.start();

    const delay = ctx.createDelay(1);
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.25;
    const delayMix = ctx.createGain();
    tone.connect(delay);
    delay.connect(delayFeedback).connect(delay);
    delay.connect(delayMix).connect(this.master);

    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulseBuffer();
    const reverbMix = ctx.createGain();
    tone.connect(reverb).connect(reverbMix).connect(this.master);

    this.fxInput = fxInput;
    this.fxNodes = { shaper, tone, chorusDepth, delay, delayMix, reverbMix };
    this.applyPreset();
  }

  /** Impulse stereo 1,8 detik: noise yang meluruh untuk reverb. */
  impulseBuffer() {
    const ctx = this.ctx;
    const length = Math.floor(ctx.sampleRate * 1.8);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.4);
      }
    }
    return buffer;
  }

  get now() {
    return this.ensure().currentTime;
  }

  /** Buffer senar hasil sintesis Karplus-Strong, di-cache per frekuensi. */
  stringBuffer(freq, plan = articulationPlan('normal')) {
    const key = Math.round(freq * 10) + ':' + plan.decayScale;
    if (this.bufferCache.has(key)) return this.bufferCache.get(key);
    const ctx = this.ensure();
    const sampleRate = ctx.sampleRate;
    const duration = 2.8 * plan.decayScale;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const period = Math.max(2, Math.round(sampleRate / freq));
    const ring = new Float32Array(period);
    for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
    // Damping sedikit bergantung frekuensi: nada rendah berdering lebih lama.
    const damping = (freq < 150 ? 0.9965 : freq < 400 ? 0.995 : 0.992) - (1 - plan.decayScale) * 0.02;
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
  pluck(freq, { when = 0, velocity = 0.9, articulation } = {}) {
    const plan = articulationPlan(articulation ?? getArticulation());
    const noteFreq = freq * plan.freqScale;
    const ctx = this.ensure();
    const source = ctx.createBufferSource();
    source.buffer = this.stringBuffer(noteFreq, plan);
    const gain = ctx.createGain();
    gain.gain.value = velocity * plan.velocityScale;
    // Sedikit lowpass supaya bunyinya hangat, bukan menusuk.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(6500, noteFreq * 14 * plan.toneScale);
    source.connect(filter).connect(gain).connect(this.fxInput);
    const start = when || ctx.currentTime;
    source.playbackRate.setValueAtTime(plan.slideFrom, start);
    if (plan.slideTime > 0) source.playbackRate.exponentialRampToValueAtTime(1, start + plan.slideTime);
    source.start(start);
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

  // Drum sequencer disintesis WebAudio tanpa file: kick dari osilator yang
  // turun nadanya, snare dan hat dari noise terfilter. Lewat rantai preset
  // dan master, jadi ikut preset, volume, dan mute.
  drum(kind, when = 0) {
    if (!['kick', 'snare', 'hat'].includes(kind)) return;
    const ctx = this.ensure();
    const start = Math.max(when, ctx.currentTime);
    const out = this.fxInput || this.master;
    const envelope = (peak, duration) => {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(peak, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      gain.connect(out);
      return gain;
    };
    const noise = (duration) => {
      const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      return source;
    };
    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, start);
      osc.frequency.exponentialRampToValueAtTime(45, start + 0.12);
      osc.connect(envelope(0.9, 0.25));
      osc.start(start);
      osc.stop(start + 0.25);
      return;
    }
    if (kind === 'snare') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 0.8;
      const burst = noise(0.18);
      burst.connect(filter).connect(envelope(0.5, 0.18));
      burst.start(start);
      const body = ctx.createOscillator();
      body.type = 'triangle';
      body.frequency.value = 190;
      body.connect(envelope(0.25, 0.08));
      body.start(start);
      body.stop(start + 0.08);
      return;
    }
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    const burst = noise(0.05);
    burst.connect(filter).connect(envelope(0.25, 0.05));
    burst.start(start);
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
