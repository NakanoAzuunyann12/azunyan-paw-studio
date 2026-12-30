// Perpustakaan chord: bentuk fingering kurasi (senar 6 -> senar 1, -1 = mute).
import { TUNING, midiToFreq } from './music-theory.js';

const SHAPES = {
  // Mayor
  C: [-1, 3, 2, 0, 1, 0], D: [-1, -1, 0, 2, 3, 2], E: [0, 2, 2, 1, 0, 0],
  F: [1, 3, 3, 2, 1, 1], G: [3, 2, 0, 0, 0, 3], A: [-1, 0, 2, 2, 2, 0],
  B: [-1, 2, 4, 4, 4, 2],
  // Minor
  Am: [-1, 0, 2, 2, 1, 0], Bm: [-1, 2, 4, 4, 3, 2], Cm: [-1, 3, 5, 5, 4, 3],
  Dm: [-1, -1, 0, 2, 3, 1], Em: [0, 2, 2, 0, 0, 0], Fm: [1, 3, 3, 1, 1, 1],
  Gm: [3, 5, 5, 3, 3, 3],
  // Dominant 7
  A7: [-1, 0, 2, 0, 2, 0], B7: [-1, 2, 1, 2, 0, 2], C7: [-1, 3, 2, 3, 1, 0],
  D7: [-1, -1, 0, 2, 1, 2], E7: [0, 2, 0, 1, 0, 0], F7: [1, 3, 1, 2, 1, 1],
  G7: [3, 2, 0, 0, 0, 1],
  // Major 7
  Cmaj7: [-1, 3, 2, 0, 0, 0], Dmaj7: [-1, -1, 0, 2, 2, 2], Emaj7: [0, 2, 1, 1, 0, 0],
  Fmaj7: [-1, -1, 3, 2, 1, 0], Gmaj7: [3, 2, 0, 0, 0, 2], Amaj7: [-1, 0, 2, 1, 2, 0],
  // Minor 7
  Am7: [-1, 0, 2, 0, 1, 0], Bm7: [-1, 2, 4, 2, 3, 2], Cm7: [-1, 3, 5, 3, 4, 3],
  Dm7: [-1, -1, 0, 2, 1, 1], Em7: [0, 2, 0, 0, 0, 0], Fm7: [1, 3, 1, 1, 1, 1],
  Gm7: [3, 5, 3, 3, 3, 3],
  // Sus & add9
  Asus2: [-1, 0, 2, 2, 0, 0], Asus4: [-1, 0, 2, 2, 3, 0],
  Dsus2: [-1, -1, 0, 2, 3, 0], Dsus4: [-1, -1, 0, 2, 3, 3],
  Esus4: [0, 2, 2, 2, 0, 0], Gsus4: [3, -1, 0, 0, 1, 3],
  Cadd9: [-1, 3, 2, 0, 3, 3], Gadd9: [3, 2, 0, 2, 0, 3],
  Dadd9: [-1, -1, 0, 2, 5, 2], Eadd9: [0, 2, 4, 1, 0, 0],
  // Power chord & diminished, buat riff
  E5: [0, 2, 2, -1, -1, -1], A5: [-1, 0, 2, 2, -1, -1], D5: [-1, -1, 0, 2, 3, -1],
  G5: [3, 5, 5, -1, -1, -1], Bdim: [-1, 2, 3, 4, 3, -1],
};

const TYPE_LABELS = {
  '': 'Mayor', m: 'Minor', 7: 'Dominant 7', maj7: 'Major 7', m7: 'Minor 7',
  sus2: 'Sus2', sus4: 'Sus4', add9: 'Add9', 5: 'Power', dim: 'Diminished',
};

export function parseChordName(name) {
  const match = /^([A-G]#?)(.*)$/.exec(name);
  if (!match) throw new RangeError(`Nama chord tidak valid: ${name}`);
  const [, root, suffix] = match;
  return { root, suffix, type: TYPE_LABELS[suffix] ?? suffix };
}

export const CHORDS = Object.entries(SHAPES).map(([name, frets]) => ({
  name,
  frets: [...frets],
  ...parseChordName(name),
}));

export const CHORD_TYPES = [...new Set(CHORDS.map((c) => c.type))];
export const CHORD_ROOTS = [...new Set(CHORDS.map((c) => c.root))];

export function getChord(name) {
  return CHORDS.find((c) => c.name === name) ?? null;
}

export function filterChords({ root = 'all', type = 'all', query = '' } = {}) {
  const q = query.trim().toLowerCase();
  return CHORDS.filter((c) =>
    (root === 'all' || c.root === root) &&
    (type === 'all' || c.type === type) &&
    (q === '' || c.name.toLowerCase().includes(q)));
}

/** Frekuensi tiap senar yang dibunyikan pada sebuah chord. */
export function chordFrequencies(chord) {
  return chord.frets
    .map((fret, i) => (fret < 0 ? null : midiToFreq(TUNING[i].midi + fret)))
    .filter((f) => f !== null);
}

/** Fret terendah yang ditekan (>0), untuk label posisi diagram. */
export function chordBaseFret(chord) {
  const pressed = chord.frets.filter((f) => f > 0);
  return pressed.length ? Math.min(...pressed) : 1;
}

export const PROGRESSIONS = [
  { id: 'pop', name: 'Pop ceria (I–V–vi–IV)', chords: ['C', 'G', 'Am', 'F'], bpm: 96 },
  { id: 'folk', name: 'Folk santai (I–IV–V)', chords: ['G', 'C', 'D', 'G'], bpm: 84 },
  { id: 'sad', name: 'Galau (vi–IV–I–V)', chords: ['Am', 'F', 'C', 'G'], bpm: 72 },
  { id: 'blues', name: 'Blues 12-bar ringkas', chords: ['E7', 'A7', 'E7', 'B7', 'A7', 'E7'], bpm: 100 },
  { id: 'jazz', name: 'Jazz lembut (ii–V–I)', chords: ['Dm7', 'G7', 'Cmaj7', 'Am7'], bpm: 80 },
  { id: 'rock', name: 'Rock power', chords: ['E5', 'G5', 'A5', 'D5'], bpm: 132 },
  { id: 'dreamy', name: 'Dreamy add9', chords: ['Cadd9', 'Gadd9', 'Am7', 'Fmaj7'], bpm: 76 },
];
