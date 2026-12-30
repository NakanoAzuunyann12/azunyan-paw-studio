import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHORDS, PROGRESSIONS, getChord, filterChords, chordFrequencies, chordBaseFret, parseChordName,
} from '../js/chord-library.js';

test('library punya banyak chord dari berbagai tipe', () => {
  assert.ok(CHORDS.length >= 40, `baru ${CHORDS.length} chord`);
  for (const name of ['C', 'Am', 'G7', 'Cmaj7', 'Em7', 'Dsus4', 'Cadd9', 'E5']) {
    assert.ok(getChord(name), `chord ${name} harus ada`);
  }
});

test('setiap chord punya 6 senar valid dan minimal 3 nada bunyi', () => {
  for (const chord of CHORDS) {
    assert.equal(chord.frets.length, 6, chord.name);
    assert.ok(chord.frets.every((f) => Number.isInteger(f) && f >= -1 && f <= 15), chord.name);
    assert.ok(chordFrequencies(chord).length >= 3, chord.name);
  }
});

test('parse nama chord', () => {
  assert.deepEqual(parseChordName('Cmaj7'), { root: 'C', suffix: 'maj7', type: 'Major 7' });
  assert.equal(parseChordName('Am').type, 'Minor');
  assert.equal(parseChordName('G').type, 'Mayor');
});

test('filter chord', () => {
  assert.ok(filterChords({ root: 'C' }).every((c) => c.root === 'C'));
  assert.ok(filterChords({ type: 'Minor' }).length >= 7);
  assert.deepEqual(filterChords({ query: 'maj7' }).map((c) => c.name).sort(),
    ['Amaj7', 'Cmaj7', 'Dmaj7', 'Emaj7', 'Fmaj7', 'Gmaj7']);
  assert.equal(filterChords({ query: 'tidakada' }).length, 0);
});

test('frekuensi chord Em memuat E2 dan base fret barre', () => {
  const freqs = chordFrequencies(getChord('Em'));
  assert.ok(Math.abs(freqs[0] - 82.41) < 0.05);
  assert.equal(chordBaseFret(getChord('F')), 1);
  assert.equal(chordBaseFret(getChord('Bm')), 2);
});

test('semua progresi hanya memakai chord yang ada', () => {
  for (const prog of PROGRESSIONS) {
    for (const name of prog.chords) assert.ok(getChord(name), `${prog.id}: ${name}`);
    assert.ok(prog.bpm >= 40 && prog.bpm <= 200);
  }
});
