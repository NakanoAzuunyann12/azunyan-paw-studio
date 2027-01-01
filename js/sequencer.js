// Riff sequencer 16 step. Logika pattern murni + UI grid.
import { midiToFreq, noteName } from './music-theory.js';
import { audio } from './audio.js'; import { getChord, chordFrequencies } from './chord-library.js'; import { chordAtBar } from './chord-track.js'; import { buildSequencerShareUrl, sanitizeSequencerState, sequencerStateFromSearch, SEQUENCER_PRESETS } from './sequencer-share.js';

export const STEPS = 16;
export const PATTERN_LENGTHS = [8, 12, 16];
export const MAX_SWING = 60;

/** Swing dibatasi 0-60 persen; nilai tidak valid menjadi 0. */
export function clampSwing(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.min(MAX_SWING, Math.max(0, Math.round(n)));
}

/** Geser step ganjil (offbeat) sebesar swing persen dari durasi step. */
export function swingOffset(step, stepDur, swing) {
  return step % 2 === 1 ? (stepDur * clampSwing(swing)) / 100 : 0;
}

/** Panjang pattern hanya 8, 12, atau 16 step; nilai lain dibulatkan ke atas. */
export function clampPatternLength(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return STEPS;
  if (n <= 8) return 8;
  if (n <= 12) return 12;
  return 16;
}

/** Velocity aksen: beat utama paling keras, offbeat paling lembut. */
export function stepVelocity(step, accent = true) {
  if (!accent) return 0.85;
  if (step % 4 === 0) return 1;
  if (step % 2 === 0) return 0.85;
  return 0.7;
}
export const SLOT_IDS = ['A', 'B', 'C', 'D'];
export const MAX_CHAIN_BARS = 16;

/** Normalisasi rantai lagu: hanya slot A-D, huruf besar, maks 16 bar. */
export function normalizeChain(chain) {
  return String(chain ?? '').toUpperCase().replace(/[^A-D]/g, '').slice(0, MAX_CHAIN_BARS);
}

/** Slot untuk bar tertentu; rantai berputar, rantai kosong berarti slot A. */
export function chainSlotAt(chain, bar) {
  const normalized = normalizeChain(chain);
  if (!normalized) return 'A';
  const index = ((Math.trunc(bar) || 0) % normalized.length + normalized.length) % normalized.length;
  return normalized[index];
}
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

export function initSequencer(root, drum = null, chordTrack = null) {
  const grid = root.querySelector('#seq-grid');
  const bpmInput = root.querySelector('#seq-bpm');
  const playBtn = root.querySelector('#seq-play');
  const presetSelect = root.querySelector('#seq-preset');
  const slotSelect = root.querySelector('#seq-slot');
  const chainInput = root.querySelector('#seq-chain');
  const status = root.querySelector('#seq-status');

  let pattern = createEmptyPattern();
  let slots = Object.fromEntries(SLOT_IDS.map((id) => [id, id === 'A' ? pattern : createEmptyPattern()]));
  let activeSlot = 'A';
  let chain = 'A';
  if (slotSelect) slotSelect.value = activeSlot;
  if (chainInput) chainInput.value = chain;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (saved) {
      if (saved.slots) {
        for (const id of SLOT_IDS) {
          if (typeof saved.slots[id] === 'string') slots[id] = deserializePattern(saved.slots[id]);
        }
      } else if (saved.pattern) {
        slots.A = deserializePattern(saved.pattern);
      }
      if (SLOT_IDS.includes(saved.activeSlot)) activeSlot = saved.activeSlot;
      if (typeof saved.chain === 'string') chain = normalizeChain(saved.chain);
      pattern = slots[activeSlot];
      if (slotSelect) slotSelect.value = activeSlot;
      if (chainInput) chainInput.value = chain;
      if (saved.bpm) bpmInput.value = saved.bpm;
      // swing/patternLength/accent dimuat di bawah, setelah deklarasinya.
      
      
      status.textContent = 'Pattern tersimpan dimuat kembali';
    }
  } catch { /* localStorage tidak tersedia — abaikan */ }
  if (!pattern.some((row) => row.some(Boolean))) {
    pattern = patternFromStrings(PRESETS[0].lines);
    slots[activeSlot] = pattern;
  }

  presetSelect.innerHTML = PRESETS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('');

  function save() {
    slots[activeSlot] = pattern;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
          pattern: serializePattern(pattern),
          slots: Object.fromEntries(SLOT_IDS.map((id) => [id, serializePattern(slots[id])])),
          activeSlot,
          chain,
          bpm: bpmInput.value,
        swing,
        patternLength,
        accent,
        }));
    } catch { /* abaikan */ }
  }

  function render(activeStep = -1) {
    // Nomor step di atas, yang kelipatan empat ditebalkan biar grup beat kebaca.
    const head = `<div class="seq-row seq-head" aria-hidden="true"><span></span>${pattern[0].slice(0, patternLength).map((_, step) =>
      `<span class="seq-step-num${step % 4 === 0 ? ' beat' : ''}${step === activeStep ? ' now' : ''}">${step + 1}</span>`).join('')}</div>`;
    grid.innerHTML = head + ROW_NOTES.map((midi, row) => `
      <div class="seq-row">
        <span class="seq-label">${noteName(midi).replace(/\d+$/, '')}</span>
        ${pattern[row].slice(0, patternLength).map((on, step) => `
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
  let swing = 0;
  let patternLength = STEPS;
  let accent = true;
  // Muat swing/panjang/aksen tersimpan (blok load di atas berjalan sebelum deklarasi ini).
  try {
    const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    swing = clampSwing(savedSettings.swing);
    patternLength = clampPatternLength(savedSettings.patternLength);
    accent = savedSettings.accent !== false;
  } catch { /* localStorage tidak tersedia — pakai bawaan */ }
  const swingInput = document.querySelector('#seq-swing');
  const swingValue = document.querySelector('#seq-swing-value');
  const lengthSelect = document.querySelector('#seq-length');
  const accentInput = document.querySelector('#seq-accent');
  function syncSwingControls() {
    if (swingInput) swingInput.value = String(swing);
    if (swingValue) swingValue.textContent = `${swing}%`;
    if (lengthSelect) lengthSelect.value = String(patternLength);
    if (accentInput) accentInput.checked = accent;
  }
  swingInput?.addEventListener('input', () => {
    swing = clampSwing(swingInput.value);
    syncSwingControls();
    save();
  });
  lengthSelect?.addEventListener('change', () => {
    patternLength = clampPatternLength(lengthSelect.value);
    if (currentStep >= patternLength) currentStep = -1;
    syncSwingControls();
    save();
    render(currentStep);
  });
  accentInput?.addEventListener('change', () => {
    accent = accentInput.checked;
    save();
  });
  syncSwingControls();
  let timer = null;
  let currentStep = -1;
  let nextTime = 0;
  // Berbagi pattern lewat URL dan galeri preset.
  function currentShareState() {
    slots[activeSlot] = pattern;
    return {
      slots: Object.fromEntries(SLOT_IDS.map((id) => [id, serializePattern(slots[id])])),
      activeSlot,
      chain: chain || 'A',
      bpm: Number(bpmInput.value) || 112,
      swing,
      patternLength,
    };
  }
  function applyShareState(raw, message) {
    const clean = sanitizeSequencerState(raw);
    if (!clean) return false;
    for (const id of SLOT_IDS) slots[id] = deserializePattern(clean.slots[id]);
    activeSlot = clean.activeSlot;
    pattern = slots[activeSlot];
    chain = clean.chain;
    swing = clean.swing;
    patternLength = clean.patternLength;
    bpmInput.value = String(clean.bpm);
    if (slotSelect) slotSelect.value = activeSlot;
    if (chainInput) chainInput.value = chain;
    syncSwingControls();
    save();
    render(currentStep);
    status.textContent = message;
    return true;
  }
  const gallery = root.querySelector('#seq-preset-gallery');
  if (gallery) {
    for (const preset of SEQUENCER_PRESETS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = '🎵 ' + preset.name;
      button.addEventListener('click', () => {
        applyShareState(preset.state, 'Preset galeri “' + preset.name + '” dimuat.');
      });
      gallery.append(button);
    }
  }
  root.querySelector('#seq-share')?.addEventListener('click', async () => {
    const url = buildSequencerShareUrl(location.href, currentShareState());
    history.replaceState(null, '', url);
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Tautan pattern disalin. Bagikan tautan itu untuk membuka pattern ini.';
    } catch {
      status.textContent = 'Tautan pattern ada di bilah alamat; salin dari sana.';
    }
  });
  const sharedState = sequencerStateFromSearch(location.search);
  if (sharedState) applyShareState(sharedState, 'Pattern dari tautan bersama dimuat.');
  let scheduledStep = 0;

  function scheduler() {
    const ctx = audio.ensure();
    const stepDur = 60 / (Number(bpmInput.value) || 112) / 4; // 16th note
    while (nextTime < ctx.currentTime + 0.12) {
      const step = scheduledStep % patternLength;
      const bar = Math.floor(scheduledStep / patternLength);
      const slot = chainSlotAt(chain, bar);
      const slotPattern = slots[slot];
      scheduledStep += 1;
      // Swing menggeser step ganjil; gitar dan drum memakai playTime yang sama.
      const playTime = nextTime + swingOffset(step, stepDur, swing);
      ROW_NOTES.forEach((midi, row) => {
        if (slotPattern[row][step]) {
          audio.pluck(midiToFreq(midi), { when: playTime, velocity: stepVelocity(step, accent) });
        }
      });
      // Baris drum ikut tempo dan rantai pattern yang sama.
      for (const row of drum?.drumsAt(step) ?? []) audio.drum(row, playTime); const chordName = step === 0 ? chordAtBar(chordTrack?.state, bar) : null; const chord = chordName ? getChord(chordName) : null; if (chord) chordFrequencies(chord).forEach((freq, i) => audio.pluck(freq, { when: playTime + i * 0.014, velocity: 0.32 }));
      const delay = Math.max(0, (playTime - ctx.currentTime) * 1000);
      setTimeout(() => {
        if (!playing) return;
        if (step === 0) {
          activeSlot = slot;
          pattern = slots[slot];
          if (slotSelect) slotSelect.value = slot;
          status.textContent = 'Rantai bar ' + (bar + 1) + ': slot ' + slot + '.' + (chordName ? ' Chord ' + chordName + '.' : '');
        }
        render(step);
      }, delay);
      currentStep = step;
      nextTime += stepDur;
    }
  }

  function start() {
    audio.ensure();
    playing = true;
    scheduledStep = 0;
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

  slotSelect?.addEventListener('change', () => {
    if (!SLOT_IDS.includes(slotSelect.value)) return;
    slots[activeSlot] = pattern;
    activeSlot = slotSelect.value;
    pattern = slots[activeSlot];
    save();
    render(currentStep);
    status.textContent = 'Slot ' + activeSlot + ' aktif. Pattern slot ini yang diedit.';
  });
  chainInput?.addEventListener('input', () => {
    chain = normalizeChain(chainInput.value);
    chainInput.value = chain;
    save();
    status.textContent = chain ? 'Rantai lagu: ' + chain + ' (' + chain.length + ' bar, berputar).' : 'Rantai kosong: slot A berputar.';
  });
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
