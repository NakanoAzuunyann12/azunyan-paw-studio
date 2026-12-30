// Riff sequencer 16 step. Logika pattern murni + UI grid.
import { midiToFreq, noteName } from './music-theory.js';
import { audio } from './audio.js';

export const STEPS = 16;
/** Baris nada pentatonik A minor, tinggi ke rendah. */
export const ROW_NOTES = [76, 74, 72, 69, 67, 64, 62, 57];

export function createEmptyPattern(rows = ROW_NOTES.length, steps = STEPS) {
  return Array.from({ length: rows }, () => Array(steps).fill(false));
}

export function toggleStep(pattern, row, step) {
  return pattern.map((r, i) => (i === row ? r.map((v, j) => (j === step ? !v : v)) : [...r]));
}

export function patternFromStrings(lines) {
  return lines.map((line) => [...line.padEnd(STEPS, '.').slice(0, STEPS)].map((ch) => ch === 'x' || ch === 'X'));
}

export function randomPattern(rng = Math.random, density = 0.22, rows = ROW_NOTES.length, steps = STEPS) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: steps }, (_, step) => rng() < density * (step % 4 === 0 ? 1.5 : 1)));
}

export function serializePattern(pattern) {
  return pattern.map((row) => row.map((v) => (v ? 'x' : '.')).join('')).join('/');
}

export function deserializePattern(text) {
  if (typeof text !== 'string' || !text) return createEmptyPattern();
  const lines = text.split('/');
  const pattern = patternFromStrings(lines);
  while (pattern.length < ROW_NOTES.length) pattern.push(Array(STEPS).fill(false));
  return pattern.slice(0, ROW_NOTES.length);
}

export const PRESETS = [
  {
    id: 'paw-groove', name: 'Paw Groove',
    lines: [
      '....x.......x...',
      '..x.....x.......',
      'x.....x.....x...',
      '......x.......x.',
      '....x.......x...',
      '..x.......x.....',
      'x.......x.......',
      'x.......x.......',
    ],
  },
  {
    id: 'mustang-run', name: 'Mustang Run',
    lines: [
      '..............xx',
      '............xx..',
      '..........xx....',
      '........xx......',
      '......xx........',
      '....xx..........',
      '..xx............',
      'xx..............',
    ],
  },
  {
    id: 'midnight', name: 'Midnight Neko',
    lines: [
      'x.......x.......',
      '....x.......x...',
      '..x.......x.....',
      '......x.......x.',
      'x.....x.....x...',
      '....x.......x...',
      '..x.......x.....',
      'x.......x.......',
    ],
  },
];

const STORAGE_KEY = 'azunyan-paw-studio:sequencer';

export function initSequencer(root) {
  const grid = root.querySelector('#seq-grid');
  const bpmInput = root.querySelector('#seq-bpm');
  const playBtn = root.querySelector('#seq-play');
  const presetSelect = root.querySelector('#seq-preset');
  const status = root.querySelector('#seq-status');

  let pattern = createEmptyPattern();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (saved?.pattern) {
      pattern = deserializePattern(saved.pattern);
      if (saved.bpm) bpmInput.value = saved.bpm;
      status.textContent = 'Pattern tersimpan dimuat kembali';
    }
  } catch { /* localStorage tidak tersedia — abaikan */ }
  if (!pattern.some((row) => row.some(Boolean))) {
    pattern = patternFromStrings(PRESETS[0].lines);
  }

  presetSelect.innerHTML = PRESETS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('');

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ pattern: serializePattern(pattern), bpm: bpmInput.value }));
    } catch { /* abaikan */ }
  }

  function render(activeStep = -1) {
    // Nomor step di atas, yang kelipatan empat ditebalkan biar grup beat kebaca.
    const head = `<div class="seq-row seq-head" aria-hidden="true"><span></span>${pattern[0].map((_, step) =>
      `<span class="seq-step-num${step % 4 === 0 ? ' beat' : ''}${step === activeStep ? ' now' : ''}">${step + 1}</span>`).join('')}</div>`;
    grid.innerHTML = head + ROW_NOTES.map((midi, row) => `
      <div class="seq-row">
        <span class="seq-label">${noteName(midi).replace(/\d+$/, '')}</span>
        ${pattern[row].map((on, step) => `
          <button type="button" class="seq-cell${on ? ' on' : ''}${step % 4 === 0 ? ' beat' : ''}${step === activeStep ? ' now' : ''}"
            data-row="${row}" data-step="${step}" aria-pressed="${on}"
            aria-label="Baris ${noteName(midi)}, step ${step + 1}${on ? ', aktif' : ''}"></button>`).join('')}
      </div>`).join('');
  }

  grid.addEventListener('click', (event) => {
    const cell = event.target.closest('.seq-cell');
    if (!cell) return;
    const row = Number(cell.dataset.row);
    const step = Number(cell.dataset.step);
    pattern = toggleStep(pattern, row, step);
    if (pattern[row][step]) audio.pluck(midiToFreq(ROW_NOTES[row]), { velocity: 0.85 });
    save();
    render(currentStep);
  });

  let playing = false;
  let timer = null;
  let currentStep = -1;
  let nextTime = 0;

  function scheduler() {
    const ctx = audio.ensure();
    const stepDur = 60 / (Number(bpmInput.value) || 112) / 4; // 16th note
    while (nextTime < ctx.currentTime + 0.12) {
      const step = (currentStep + 1) % STEPS;
      ROW_NOTES.forEach((midi, row) => {
        if (pattern[row][step]) {
          audio.pluck(midiToFreq(midi), { when: nextTime, velocity: step % 4 === 0 ? 0.95 : 0.8 });
        }
      });
      const delay = Math.max(0, (nextTime - ctx.currentTime) * 1000);
      setTimeout(() => { if (playing) render(step); }, delay);
      currentStep = step;
      nextTime += stepDur;
    }
  }

  function start() {
    audio.ensure();
    playing = true;
    currentStep = -1;
    nextTime = audio.now + 0.06;
    timer = setInterval(scheduler, 25);
    playBtn.textContent = 'Berhenti';
    playBtn.setAttribute('aria-pressed', 'true');
  }
  function stop() {
    playing = false;
    clearInterval(timer);
    timer = null;
    currentStep = -1;
    playBtn.textContent = 'Putar riff';
    playBtn.setAttribute('aria-pressed', 'false');
    render();
  }

  playBtn.addEventListener('click', () => (playing ? stop() : start()));
  bpmInput.addEventListener('change', save);
  root.querySelector('#seq-load-preset').addEventListener('click', () => {
    const preset = PRESETS.find((p) => p.id === presetSelect.value) ?? PRESETS[0];
    pattern = patternFromStrings(preset.lines);
    save();
    render(currentStep);
    status.textContent = `Preset “${preset.name}” dimuat.`;
  });
  root.querySelector('#seq-random').addEventListener('click', () => {
    pattern = randomPattern();
    save();
    render(currentStep);
    status.textContent = 'Pattern acak baru dibuat. Tekan putar';
  });
  root.querySelector('#seq-clear').addEventListener('click', () => {
    pattern = createEmptyPattern();
    save();
    render(currentStep);
    status.textContent = 'Grid dikosongkan. Kanvas riff baru menunggumu.';
  });

  render();
}
