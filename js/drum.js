// Baris drum kick, snare, dan hat buat sequencer: grid 16 step, toggle
// tersimpan lokal, data rusak disaring pas dimuat. Bunyi disintesis di audio.js.

export const DRUM_ROWS = ['kick', 'snare', 'hat'];
export const DRUM_STEPS = 16;

const DRUM_LABELS = { kick: 'Kick', snare: 'Snare', hat: 'Hat' };
const DEFAULT_HITS = {
  kick: [0, 8],
  snare: [4, 12],
  hat: [0, 2, 4, 6, 8, 10, 12, 14],
};
const STORAGE_KEY = 'azunyan-drums';

// Groove awal: kick di ketukan 1 dan 3, snare di 2 dan 4, hat tiap delapan.
export function defaultDrums() {
  return Object.fromEntries(DRUM_ROWS.map((row) => [
    row,
    Array.from({ length: DRUM_STEPS }, (_, step) => DEFAULT_HITS[row].includes(step)),
  ]));
}

// Saring data tersimpan: baris asing dibuang, sel non-boolean dimatikan,
// baris yang hilang atau rusak balik ke groove awal.
export function normalizeDrums(value) {
  const fallback = defaultDrums();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback;
  return Object.fromEntries(DRUM_ROWS.map((row) => {
    const steps = value[row];
    return [row, Array.from({ length: DRUM_STEPS }, (_, step) => (
      Array.isArray(steps) ? steps[step] === true : fallback[row][step]
    ))];
  }));
}

export function toggleDrum(drums, row, step) {
  const next = normalizeDrums(drums);
  if (!DRUM_ROWS.includes(row) || !Number.isInteger(step) || step < 0 || step >= DRUM_STEPS) return next;
  next[row] = next[row].map((active, index) => (index === step ? !active : active));
  return next;
}

// Baris drum yang bunyi di satu step, buat scheduler sequencer.
export function drumsAt(drums, step) {
  if (!Number.isInteger(step) || step < 0 || step >= DRUM_STEPS) return [];
  return DRUM_ROWS.filter((row) => Boolean(
    drums && Array.isArray(drums[row]) && drums[row][step] === true,
  ));
}

function loadDrums() {
  try { return normalizeDrums(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
  catch { return defaultDrums(); }
}

function saveDrums(drums) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(drums)); } catch { /* penyimpanan penuh atau diblokir */ }
}

export function initDrum(panel) {
  const grid = panel?.querySelector('#drum-grid');
  if (!grid) return { drumsAt: () => [] };
  grid.style.marginTop = '12px';
  let drums = loadDrums();

  function render() {
    grid.replaceChildren();
    for (const row of DRUM_ROWS) {
      const rowEl = document.createElement('div');
      rowEl.className = 'seq-row drum-row';
      const label = document.createElement('span');
      label.className = 'seq-label';
      label.textContent = DRUM_LABELS[row];
      rowEl.append(label);
      drums[row].forEach((active, step) => {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'seq-cell drum-cell' + (active ? ' on' : '') + (step % 4 === 0 ? ' beat' : '');
        cell.setAttribute('aria-pressed', String(active));
        cell.setAttribute('aria-label', DRUM_LABELS[row] + ' step ' + (step + 1));
        cell.title = cell.getAttribute('aria-label');
        cell.addEventListener('click', () => {
          drums = toggleDrum(drums, row, step);
          saveDrums(drums);
          render();
        });
        rowEl.append(cell);
      });
      grid.append(rowEl);
    }
  }

  render();
  return { drumsAt: (step) => drumsAt(drums, step) };
}
