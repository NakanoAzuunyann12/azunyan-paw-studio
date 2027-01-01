import assert from 'node:assert/strict';
import test from 'node:test';

import { PRESETS, normalizePreset, presetById } from '../js/presets.js';

test('empat preset roadmap ada dengan nama yang dijanjikan', () => {
  assert.deepEqual(PRESETS.map((preset) => preset.name), [
    'Akustik Hangat',
    'Mustang Clean',
    'Crunch Paw',
    'Lo-fi Kamar',
  ]);
});

test('parameter tiap preset dalam batas aman', () => {
  for (const preset of PRESETS) {
    assert.ok(preset.drive >= 0 && preset.drive <= 1, preset.id);
    assert.ok(preset.chorus >= 0 && preset.chorus <= 1, preset.id);
    assert.ok(preset.delayMs >= 0 && preset.delayMs <= 1000, preset.id);
    assert.ok(preset.delayMix >= 0 && preset.delayMix < 0.5, preset.id);
    assert.ok(preset.reverbMix >= 0 && preset.reverbMix < 0.5, preset.id);
    assert.ok(preset.toneHz >= 1000 && preset.toneHz <= 10000, preset.id);
  }
});

test('pilihan tersimpan yang rusak jatuh ke preset awal', () => {
  assert.equal(normalizePreset('crunch-paw'), 'crunch-paw');
  assert.equal(normalizePreset('preset-ngawur'), 'akustik-hangat');
  assert.equal(normalizePreset(null), 'akustik-hangat');
  assert.equal(presetById(undefined).id, 'akustik-hangat');
});
