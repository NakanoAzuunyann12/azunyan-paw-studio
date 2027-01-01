import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSequencerShareUrl,
  decodeSequencerState,
  encodeSequencerState,
  sanitizeSequencerState,
  sequencerStateFromSearch,
  SEQUENCER_PRESETS,
} from '../js/sequencer-share.js';

const sample = () => sanitizeSequencerState({
  slots: {
    A: 'x...x...x...x.../....x.......x...',
    B: '..x...x...x...x.',
    C: 'x.......x.......',
    D: '',
  },
  activeSlot: 'B',
  chain: 'ABAC',
  bpm: 118,
  swing: 12,
  patternLength: 12,
});

test('encode/decode round-trips slots A-D, chain, bpm, swing, and length', () => {
  const state = sample();
  assert.deepEqual(decodeSequencerState(encodeSequencerState(state)), state);
  const url = buildSequencerShareUrl('https://example.test/studio?x=1', state);
  assert.ok(url.includes('#sequencer'));
  assert.deepEqual(sequencerStateFromSearch(new URL(url).search), state);
});

test('corrupt values are clamped or rejected safely', () => {
  assert.equal(decodeSequencerState('!!!'), null);
  assert.equal(decodeSequencerState(''), null);
  assert.equal(decodeSequencerState(null), null);
  assert.equal(sanitizeSequencerState(null), null);
  assert.equal(sanitizeSequencerState({ bpm: 120 }), null);
  const clean = sanitizeSequencerState({
    slots: { A: 'xXo!short', B: 42 },
    activeSlot: 'Z',
    chain: 'aZb-'.repeat(10),
    bpm: 9999,
    swing: -5,
    patternLength: 11,
  });
  assert.equal(clean.bpm, 220);
  assert.equal(clean.swing, 0);
  assert.equal(clean.patternLength, 12);
  assert.equal(clean.activeSlot, 'A');
  assert.ok(clean.chain.length <= 16);
  assert.ok(/^[A-D]+$/.test(clean.chain));
  for (const slot of Object.values(clean.slots)) {
    const lines = slot.split('/');
    assert.equal(lines.length, 8);
    for (const line of lines) assert.ok(/^[x.]{16}$/.test(line));
  }
});

test('preset gallery has six valid presets including the named three', () => {
  assert.equal(SEQUENCER_PRESETS.length, 6);
  const names = SEQUENCER_PRESETS.map((preset) => preset.name);
  for (const name of ['Rainy Window', 'Sakura Steps', 'Night Drive']) {
    assert.ok(names.includes(name), name);
  }
  assert.equal(new Set(SEQUENCER_PRESETS.map((preset) => preset.id)).size, 6);
  for (const preset of SEQUENCER_PRESETS) {
    assert.deepEqual(decodeSequencerState(encodeSequencerState(preset.state)), preset.state);
    assert.ok(Object.values(preset.state.slots).some((slot) => slot.includes('x')));
  }
});
