import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeChordTrack, chordAtBar } from '../js/chord-track.js';
import { PROGRESSIONS } from '../js/chord-library.js';

test('chord track dinormalisasi ke progresi library yang valid', () => {
  assert.deepEqual(normalizeChordTrack(null), { enabled: false, progressionId: PROGRESSIONS[0].id });
  assert.deepEqual(normalizeChordTrack({ enabled: 'yes', progressionId: 'tidak-ada' }), {
    enabled: false,
    progressionId: PROGRESSIONS[0].id,
  });
  assert.deepEqual(normalizeChordTrack({ enabled: true, progressionId: 'jazz' }), {
    enabled: true,
    progressionId: 'jazz',
  });
});

test('chord track berputar tiap bar dan diam saat mati', () => {
  const state = { enabled: true, progressionId: 'pop' };
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((bar) => chordAtBar(state, bar)), ['C', 'G', 'Am', 'F', 'C', 'G']);
  assert.equal(chordAtBar(state, -1), 'F');
  assert.equal(chordAtBar({ ...state, enabled: false }, 0), null);
  assert.equal(chordAtBar(state, Number.NaN), null);
});
