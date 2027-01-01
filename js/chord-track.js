import { PROGRESSIONS } from './chord-library.js';

export const CHORD_TRACK_STORAGE_KEY = 'azunyan-paw-studio:chord-track';

export function normalizeChordTrack(value) {
  const progression = PROGRESSIONS.find((item) => item.id === value?.progressionId) ?? PROGRESSIONS[0];
  return { enabled: value?.enabled === true, progressionId: progression.id };
}

export function chordAtBar(value, bar) {
  const state = normalizeChordTrack(value);
  if (!state.enabled || !Number.isFinite(bar)) return null;
  const progression = PROGRESSIONS.find((item) => item.id === state.progressionId);
  const length = progression.chords.length;
  const index = ((Math.floor(bar) % length) + length) % length;
  return progression.chords[index] ?? null;
}

function loadChordTrack() {
  try {
    return normalizeChordTrack(JSON.parse(localStorage.getItem(CHORD_TRACK_STORAGE_KEY)));
  } catch {
    return normalizeChordTrack(null);
  }
}

export function initChordTrack(root) {
  if (!root) return { chordAt: () => null };
  const toggle = root.querySelector('#seq-chord-track');
  const select = root.querySelector('#seq-chord-progression');
  let state = loadChordTrack();

  if (select) {
    select.replaceChildren(...PROGRESSIONS.map((progression) => {
      const option = document.createElement('option');
      option.value = progression.id;
      option.textContent = `${progression.name} (${progression.chords.join('-')})`;
      return option;
    }));
  }

  const apply = () => {
    if (toggle) toggle.checked = state.enabled;
    if (select) select.value = state.progressionId;
  };
  const update = (patch) => {
    state = normalizeChordTrack({ ...state, ...patch });
    apply();
    try { localStorage.setItem(CHORD_TRACK_STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  };

  toggle?.addEventListener('change', () => update({ enabled: toggle.checked }));
  select?.addEventListener('change', () => update({ progressionId: select.value }));
  apply();

  return {
    get state() { return { ...state }; },
    chordAt: (bar) => chordAtBar(state, bar),
  };
}
