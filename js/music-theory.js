// Teori musik murni — tanpa DOM, bisa diuji di Node.
export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const ROOT_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** Senar gitar standar, dari senar 6 (paling rendah) ke senar 1. */
export const TUNING = [
  { string: 6, name: 'E', midi: 40 },
  { string: 5, name: 'A', midi: 45 },
  { string: 4, name: 'D', midi: 50 },
  { string: 3, name: 'G', midi: 55 },
  { string: 2, name: 'B', midi: 59 },
  { string: 1, name: 'E', midi: 64 },
];

export const SCALES = {
  major: { label: 'Mayor (Ionian)', intervals: [0, 2, 4, 5, 7, 9, 11] },
  naturalMinor: { label: 'Minor natural (Aeolian)', intervals: [0, 2, 3, 5, 7, 8, 10] },
  majorPentatonic: { label: 'Pentatonik mayor', intervals: [0, 2, 4, 7, 9] },
  minorPentatonic: { label: 'Pentatonik minor', intervals: [0, 3, 5, 7, 10] },
  blues: { label: 'Blues', intervals: [0, 3, 5, 6, 7, 10] },
  dorian: { label: 'Dorian', intervals: [0, 2, 3, 5, 7, 9, 10] },
  mixolydian: { label: 'Mixolydian', intervals: [0, 2, 4, 5, 7, 9, 10] },
  harmonicMinor: { label: 'Minor harmonik', intervals: [0, 2, 3, 5, 7, 8, 11] },
};

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function freqToMidi(freq) {
  if (!(freq > 0)) throw new RangeError('Frekuensi harus positif');
  return 69 + 12 * Math.log2(freq / 440);
}

export function pitchClass(midi) {
  return ((Math.round(midi) % 12) + 12) % 12;
}

export function noteName(midi) {
  const m = Math.round(midi);
  return `${NOTE_NAMES[pitchClass(m)]}${Math.floor(m / 12) - 1}`;
}

export function rootToPitchClass(root) {
  const pc = NOTE_NAMES.indexOf(root);
  if (pc === -1) throw new RangeError(`Root tidak dikenal: ${root}`);
  return pc;
}

/** Himpunan pitch class untuk root + skala. */
export function scalePitchClasses(root, scaleKey) {
  const scale = SCALES[scaleKey];
  if (!scale) throw new RangeError(`Skala tidak dikenal: ${scaleKey}`);
  const rootPc = rootToPitchClass(root);
  return new Set(scale.intervals.map((i) => (rootPc + i) % 12));
}

export function isInScale(midi, root, scaleKey) {
  return scalePitchClasses(root, scaleKey).has(pitchClass(midi));
}

export function isRootNote(midi, root) {
  return pitchClass(midi) === rootToPitchClass(root);
}

/** Derajat skala (1-based) atau null bila nada di luar skala. */
export function scaleDegree(midi, root, scaleKey) {
  const scale = SCALES[scaleKey];
  if (!scale) throw new RangeError(`Skala tidak dikenal: ${scaleKey}`);
  const rel = (pitchClass(midi) - rootToPitchClass(root) + 12) % 12;
  const idx = scale.intervals.indexOf(rel);
  return idx === -1 ? null : idx + 1;
}

/** MIDI pada senar tertentu (indeks 0 = senar 6) dan fret tertentu. */
export function fretMidi(stringIndex, fret) {
  if (!TUNING[stringIndex]) throw new RangeError(`Senar tidak dikenal: ${stringIndex}`);
  if (!Number.isInteger(fret) || fret < 0) throw new RangeError('Fret harus bilangan bulat >= 0');
  return TUNING[stringIndex].midi + fret;
}

export function centsBetween(freq, referenceFreq) {
  if (!(freq > 0) || !(referenceFreq > 0)) throw new RangeError('Frekuensi harus positif');
  return 1200 * Math.log2(freq / referenceFreq);
}

/** Nada terdekat dari sebuah frekuensi, lengkap dengan deviasi cents. */
export function nearestNote(freq) {
  const exact = freqToMidi(freq);
  const midi = Math.round(exact);
  return {
    midi,
    name: noteName(midi),
    cents: Math.round((exact - midi) * 100),
    targetFreq: midiToFreq(midi),
  };
}
