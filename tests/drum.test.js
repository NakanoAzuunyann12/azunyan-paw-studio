import assert from 'node:assert/strict';
import test from 'node:test';

import { defaultDrums, drumsAt, normalizeDrums, toggleDrum } from '../js/drum.js';

test('groove awal kick snare hat 16 step', () => {
  const drums = defaultDrums();
  assert.equal(drums.kick.length, 16);
  assert.deepEqual(drumsAt(drums, 0), ['kick', 'hat']);
  assert.deepEqual(drumsAt(drums, 4), ['snare', 'hat']);
  assert.deepEqual(drumsAt(drums, 8), ['kick', 'hat']);
  assert.deepEqual(drumsAt(drums, 12), ['snare', 'hat']);
  assert.deepEqual(drumsAt(drums, 1), []);
});

test('data drum rusak disaring, baris asing dibuang', () => {
  assert.deepEqual(normalizeDrums(null), defaultDrums());
  assert.deepEqual(normalizeDrums('rusak'), defaultDrums());
  const drums = normalizeDrums({
    kick: [true, 'iya', 1, false],
    snare: 'rusak',
    hat: [false, true],
    tom: [true],
  });
  assert.deepEqual(Object.keys(drums), ['kick', 'snare', 'hat']);
  assert.deepEqual(drums.kick.slice(0, 4), [true, false, false, false]);
  assert.equal(drums.kick.length, 16);
  assert.deepEqual(drums.snare, defaultDrums().snare);
  assert.deepEqual(drums.hat.slice(0, 3), [false, true, false]);
});

test('toggle drum membalik sel tanpa mengubah data asal', () => {
  const drums = defaultDrums();
  const next = toggleDrum(drums, 'kick', 4);
  assert.equal(next.kick[4], true);
  assert.equal(drums.kick[4], false);
  assert.deepEqual(drumsAt(next, 4), ['kick', 'snare', 'hat']);
  assert.deepEqual(toggleDrum(next, 'kick', 4), drums);
  assert.deepEqual(toggleDrum(drums, 'tom', 0), drums);
  assert.deepEqual(toggleDrum(drums, 'kick', 16), drums);
  assert.deepEqual(drumsAt(drums, -1), []);
});
