// Metronome: BPM, tap tempo, birama 3/4 4/4 6/8, aksen + visual beat.
import { audio } from './audio.js';

export const TIME_SIGNATURES = {
  '3/4': { beats: 3, label: '3/4 — waltz' },
  '4/4': { beats: 4, label: '4/4 — umum' },
  '6/8': { beats: 6, label: '6/8 — ayun' },
};

/** Interval antar-ketukan (ms). 6/8 dihitung per eighth-note. */
export function beatIntervalMs(bpm, signature = '4/4') {
  if (!(bpm > 0)) throw new RangeError('BPM harus positif');
  const quarterMs = 60000 / bpm;
  return signature === '6/8' ? quarterMs / 2 : quarterMs;
}

export function isAccentBeat(beatIndex, signature = '4/4') {
  if (signature === '6/8') return beatIndex % 3 === 0;
  return beatIndex === 0;
}

export function clampBpm(bpm) {
  return Math.min(240, Math.max(30, Math.round(bpm) || 90));
}

export function initMetronome(root) {
  const slider = root.querySelector('#metro-bpm-slider');
  const input = root.querySelector('#metro-bpm');
  const sigSelect = root.querySelector('#metro-sig');
  const toggleBtn = root.querySelector('#metro-toggle');
  const tapBtn = root.querySelector('#metro-tap');
  const dotsBox = root.querySelector('#metro-dots');
  const tempoName = root.querySelector('#metro-tempo-name');

  sigSelect.innerHTML = Object.entries(TIME_SIGNATURES).map(([key, sig]) =>
    `<option value="${key}"${key === '4/4' ? ' selected' : ''}>${sig.label}</option>`).join('');

  let playing = false;
  let timer = null;
  let nextBeatTime = 0;
  let beatIndex = 0;
  const visualQueue = [];

  function bpm() { return clampBpm(Number(input.value)); }
  function describeTempo(value) {
    if (value < 60) return 'Largo — sangat pelan';
    if (value < 76) return 'Adagio — pelan santai';
    if (value < 108) return 'Andante — berjalan';
    if (value < 132) return 'Moderato — sedang';
    if (value < 168) return 'Allegro — ceria';
    return 'Presto — ngebut!';
  }
  function syncTempo(value) {
    const v = clampBpm(value);
    slider.value = v;
    input.value = v;
    tempoName.textContent = describeTempo(v);
  }
  function renderDots(active = -1) {
    const beats = TIME_SIGNATURES[sigSelect.value].beats;
    dotsBox.innerHTML = Array.from({ length: beats }, (_, i) =>
      `<span class="metro-dot${isAccentBeat(i, sigSelect.value) ? ' accent' : ''}${i === active ? ' active' : ''}"></span>`).join('');
  }

  function scheduler() {
    const ctx = audio.ensure();
    while (nextBeatTime < ctx.currentTime + 0.12) {
      const accent = isAccentBeat(beatIndex, sigSelect.value);
      audio.click({ accent, when: nextBeatTime });
      visualQueue.push({ beat: beatIndex, time: nextBeatTime });
      const interval = beatIntervalMs(bpm(), sigSelect.value) / 1000;
      nextBeatTime += interval;
      beatIndex = (beatIndex + 1) % TIME_SIGNATURES[sigSelect.value].beats;
    }
    const now = ctx.currentTime;
    while (visualQueue.length && visualQueue[0].time <= now) {
      renderDots(visualQueue.shift().beat);
    }
  }

  function start() {
    audio.ensure();
    playing = true;
    beatIndex = 0;
    visualQueue.length = 0;
    nextBeatTime = audio.now + 0.06;
    timer = setInterval(scheduler, 25);
    toggleBtn.textContent = '⏹ Berhenti';
    toggleBtn.setAttribute('aria-pressed', 'true');
  }
  function stop() {
    playing = false;
    clearInterval(timer);
    timer = null;
    toggleBtn.textContent = '▶ Mulai metronome';
    toggleBtn.setAttribute('aria-pressed', 'false');
    renderDots();
  }

  toggleBtn.addEventListener('click', () => (playing ? stop() : start()));
  slider.addEventListener('input', () => syncTempo(slider.value));
  input.addEventListener('change', () => syncTempo(input.value));
  sigSelect.addEventListener('change', () => { beatIndex = 0; renderDots(); });

  let taps = [];
  tapBtn.addEventListener('click', () => {
    const now = performance.now();
    taps = taps.filter((t) => now - t < 2500);
    taps.push(now);
    if (taps.length >= 2) {
      const intervals = taps.slice(1).map((t, i) => t - taps[i]);
      const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      syncTempo(60000 / avg);
    }
    tapBtn.textContent = `👆 Tap (${taps.length})`;
  });

  syncTempo(90);
  renderDots();
}
