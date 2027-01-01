import assert from 'node:assert/strict';
import test from 'node:test';

import { strumPlan } from '../js/humanize.js';

test('senar pertama tepat waktu, sisanya menyebar naik', () => {
  const plan = strumPlan(6, { rng: () => 0.5 });
  assert.equal(plan.length, 6);
  assert.equal(plan[0].atMs, 0);
  for (let i = 1; i < plan.length; i++) {
    assert.ok(plan[i].atMs > plan[i - 1].atMs);
  }
});

test('rng tetap memberi rencana yang sama persis', () => {
  const a = strumPlan(6, { spreadMs: 42, velocity: 0.8, rng: () => 0.25 });
  const b = strumPlan(6, { spreadMs: 42, velocity: 0.8, rng: () => 0.25 });
  assert.deepEqual(a, b);
});

test('jeda per senar tetap di sekitar spread, tidak liar', () => {
  for (const roll of [0, 1]) {
    const plan = strumPlan(6, { spreadMs: 42, rng: () => roll });
    for (let i = 1; i < plan.length; i++) {
      const gap = plan[i].atMs - plan[i - 1].atMs;
      assert.ok(gap >= 42 * 0.82 - 1e-9 && gap <= 42 * 1.18 + 1e-9, `gap ${gap}`);
    }
  }
});

test('velocity berubah tipis dan tetap dalam batas aman', () => {
  const soft = strumPlan(6, { velocity: 0.8, rng: () => 0 });
  const loud = strumPlan(6, { velocity: 0.8, rng: () => 1 });
  assert.ok(soft.every((note) => note.velocity >= 0.8 * 0.92 - 1e-9));
  assert.ok(loud.every((note) => note.velocity <= 0.8 * 1.08 + 1e-9));
  assert.ok(strumPlan(6, { velocity: 1, rng: () => 1 }).every((note) => note.velocity <= 1));
});
