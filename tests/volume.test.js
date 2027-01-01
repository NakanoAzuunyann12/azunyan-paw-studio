import assert from 'node:assert/strict';
import test from 'node:test';

import { clampVolume, masterGain, normalizeVolume } from '../js/volume.js';

test('volume awal 85 saat data kosong atau rusak', () => {
  assert.equal(clampVolume(undefined), 85);
  assert.equal(clampVolume('bukan angka'), 85);
  assert.equal(clampVolume(NaN), 85);
  assert.equal(clampVolume(Infinity), 85);
  assert.deepEqual(normalizeVolume(null), { volume: 85, muted: false });
});

test('volume di luar rentang dijepit 0 sampai 100', () => {
  assert.equal(clampVolume(-20), 0);
  assert.equal(clampVolume(250), 100);
  assert.equal(clampVolume(42.6), 43);
  assert.deepEqual(normalizeVolume({ volume: 9999, muted: 'iya' }), { volume: 100, muted: false });
});

test('mute hanya aktif kalau nilainya benar boolean true', () => {
  assert.deepEqual(normalizeVolume({ volume: 50, muted: true }), { volume: 50, muted: true });
  assert.deepEqual(normalizeVolume({ volume: 50, muted: 1 }), { volume: 50, muted: false });
});

test('gain master mengikuti volume, mute selalu nol', () => {
  assert.equal(masterGain({ volume: 85, muted: false }), 0.85);
  assert.equal(masterGain({ volume: 0, muted: false }), 0);
  assert.equal(masterGain({ volume: 85, muted: true }), 0);
});
