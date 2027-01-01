// Kuis fingering: bayangkan fingering chord, buka diagram, nilai ingat/lupa (SRS ringan).
import { CHORDS, chordFrequencies, getChord } from './chord-library.js';
import { chordDiagramSvg } from './chords.js';

export const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14];
const STORAGE_KEY = 'azunyan-paw-studio:fingering-srs';
const DAY_MS = 86400000;

function chordNames() {
  return CHORDS.map((chord) => chord.name);
}

// Saring state tersimpan: chord asing dan angka rusak dibuang.
export function normalizeSrs(raw, validNames = chordNames()) {
  const valid = new Set(validNames);
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [name, entry] of Object.entries(raw)) {
    if (!valid.has(name) || !entry || typeof entry !== 'object') continue;
    const { box, dueDay } = entry;
    if (!Number.isFinite(box) || !Number.isFinite(dueDay)) continue;
    if (box < 0 || dueDay < 0) continue;
    clean[name] = {
      box: Math.min(SRS_INTERVAL_DAYS.length - 1, Math.floor(box)),
      dueDay: Math.floor(dueDay),
    };
  }
  return clean;
}

// Chord jatuh tempo dulu, lalu chord yang belum pernah dinilai.
export function nextChord(state, names = chordNames(), todayDay = Math.floor(Date.now() / DAY_MS)) {
  const clean = normalizeSrs(state, names);
  const due = names
    .filter((name) => clean[name] && clean[name].dueDay <= todayDay)
    .sort((a, b) => clean[a].dueDay - clean[b].dueDay || names.indexOf(a) - names.indexOf(b));
  if (due.length) return due[0];
  const unseen = names.find((name) => !clean[name]);
  if (unseen) return unseen;
  return [...names].sort((a, b) => clean[a].dueDay - clean[b].dueDay)[0] ?? null;
}

// Ingat naik satu kotak, lupa kembali ke kotak awal.
export function reviewChord(state, name, remembered, todayDay = Math.floor(Date.now() / DAY_MS)) {
  const clean = normalizeSrs(state);
  if (!chordNames().includes(name)) return clean;
  const box = remembered
    ? Math.min(SRS_INTERVAL_DAYS.length - 1, (clean[name]?.box ?? 0) + 1)
    : 0;
  return { ...clean, [name]: { box, dueDay: todayDay + SRS_INTERVAL_DAYS[box] } };
}

function loadState() {
  try {
    return normalizeSrs(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return {};
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan tidak tersedia: kuis tetap jalan tanpa persistensi.
  }
}

export function initFingeringQuiz(panel, audio) {
  if (!panel) return;
  const prompt = panel.querySelector('#fingering-prompt');
  const diagram = panel.querySelector('#fingering-diagram');
  const revealBtn = panel.querySelector('#fingering-reveal');
  const rememberedBtn = panel.querySelector('#fingering-remembered');
  const forgotBtn = panel.querySelector('#fingering-forgot');
  const status = panel.querySelector('#fingering-status');
  if (!prompt || !diagram || !revealBtn || !rememberedBtn || !forgotBtn || !status) return;
  let state = loadState();
  let current = null;

  function showNext() {
    current = nextChord(state);
    diagram.innerHTML = '';
    rememberedBtn.disabled = true;
    forgotBtn.disabled = true;
    prompt.textContent = current
      ? `Bayangkan fingering chord ${current}, lalu buka diagramnya.`
      : 'Tidak ada chord untuk kuis.';
    status.textContent = `${Object.keys(state).length} chord dinilai`;
  }

  revealBtn.addEventListener('click', () => {
    const chord = current ? getChord(current) : null;
    if (!chord) return;
    diagram.innerHTML = chordDiagramSvg(chord);
    audio?.strum(chordFrequencies(chord));
    rememberedBtn.disabled = false;
    forgotBtn.disabled = false;
  });

  function review(remembered) {
    if (!current) return;
    state = reviewChord(state, current, remembered);
    saveState(state);
    showNext();
  }

  rememberedBtn.addEventListener('click', () => review(true));
  forgotBtn.addEventListener('click', () => review(false));
  showNext();
}
