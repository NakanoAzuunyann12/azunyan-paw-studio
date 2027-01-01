import test from 'node:test';
import assert from 'node:assert/strict';
import { clampBpm, backingPlan, eventDelaySeconds } from '../js/backing-track.js';

test('tempo dijepit ke 40-200 BPM', () => {
  assert.equal(clampBpm(20), 40);
  assert.equal(clampBpm(96), 96);
  assert.equal(clampBpm(240), 200);
  assert.equal(clampBpm('bukan angka'), 96);
});

test('rencana dua chord berisi 16 event dengan durasi birama', () => {
  const plan = backingPlan(['C', 'G'], 60);
  assert.equal(plan.length, 16);
  assert.deepEqual(plan.slice(0, 8).map((event) => event.type), [
    'click',
    'bass',
    'click',
    'strum-down',
    'click',
    'bass',
    'click',
    'strum-up',
  ]);
  assert.deepEqual(plan.slice(0, 8).map((event) => event.beat), [1, 1, 2, 2, 3, 3, 4, 4]);
  assert.equal(plan[0].accent, true);
  assert.equal(plan[2].accent, false);
  assert.equal(plan[8].chord, 'G');
  assert.equal(plan[8].at, 4);
  assert.equal(plan.at(-1).at + plan.at(-1).duration, 8);
});

test('click dan bass pada ketukan sama tidak berjeda', () => {
  const plan = backingPlan(['C', 'G'], 60);
  assert.equal(eventDelaySeconds(plan, 0), 0);
  assert.equal(eventDelaySeconds(plan, 1), 1);
  assert.equal(eventDelaySeconds(plan, plan.length - 1), 1);
});
