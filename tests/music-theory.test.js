import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TUNING, midiToFreq, freqToMidi, noteName, scalePitchClasses,
  isInScale, isRootNote, scaleDegree, fretMidi, centsBetween, nearestNote,
} from '../js/music-theory.js';

test('A4 = 440 Hz dan konversi bolak-balik konsisten', () => {
  assert.equal(midiToFreq(69), 440);
  assert.ok(Math.abs(freqToMidi(440) - 69) < 1e-9);
  assert.ok(Math.abs(freqToMidi(midiToFreq(52)) - 52) < 1e-9);
});

test('tuning standar E A D G B E', () => {
  assert.deepEqual(TUNING.map((s) => s.name), ['E', 'A', 'D', 'G', 'B', 'E']);
  assert.deepEqual(TUNING.map((s) => noteName(s.midi)), ['E2', 'A2', 'D3', 'G3', 'B3', 'E4']);
  assert.ok(Math.abs(midiToFreq(TUNING[0].midi) - 82.41) < 0.05);
});

test('nama nada dan fret', () => {
  assert.equal(noteName(60), 'C4');
  assert.equal(noteName(61), 'C#4');
  assert.equal(fretMidi(0, 12), 52); // senar 6 fret 12 = E3
  assert.equal(noteName(fretMidi(5, 5)), 'A4');
  assert.throws(() => fretMidi(9, 0), RangeError);
});

test('skala pentatonik minor A berisi A C D E G', () => {
  const pcs = scalePitchClasses('A', 'minorPentatonic');
  assert.deepEqual([...pcs].sort((a, b) => a - b), [0, 2, 4, 7, 9]);
  assert.equal(isInScale(57, 'A', 'minorPentatonic'), true); // A3
  assert.equal(isInScale(59, 'A', 'minorPentatonic'), false); // B3
  assert.equal(isRootNote(69, 'A'), true);
  assert.equal(scaleDegree(60, 'A', 'minorPentatonic'), 2); // C = derajat 2
  assert.equal(scaleDegree(59, 'A', 'minorPentatonic'), null);
});

test('semua skala terdefinisi masuk akal', async () => {
  const { SCALES } = await import('../js/music-theory.js');
  for (const [key, scale] of Object.entries(SCALES)) {
    assert.ok(scale.intervals.includes(0), `${key} harus memuat root`);
    assert.ok(scale.intervals.every((i) => i >= 0 && i < 12), `${key} interval valid`);
    assert.equal(new Set(scale.intervals).size, scale.intervals.length, `${key} tanpa duplikat`);
  }
});

test('cents dan nada terdekat', () => {
  assert.ok(Math.abs(centsBetween(880, 440) - 1200) < 1e-9);
  const near = nearestNote(445);
  assert.equal(near.name, 'A4');
  assert.ok(near.cents > 15 && near.cents < 25);
});
