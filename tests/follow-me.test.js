import assert from 'node:assert/strict';
import test from 'node:test';
import { FOLLOW_LENGTH, answerSequence, makeSequence } from '../js/follow-me.js';

test('makeSequence deterministik dari rng suntikan', () => {
  const values = [0, 0.2, 0.4, 0.6, 0.8, 0.99];
  let index = 0;
  const sequence = makeSequence(() => values[index++]);
  assert.equal(FOLLOW_LENGTH, 6);
  assert.deepEqual(sequence, [40, 45, 50, 55, 59, 64]);
  assert.deepEqual(makeSequence(() => 0), [40, 40, 40, 40, 40, 40]);
});

test('answerSequence: benar maju, salah tetap, selesai di akhir', () => {
  const sequence = [40, 45, 50];
  assert.deepEqual(answerSequence(sequence, 0, 45), {
    correct: false,
    position: 0,
    complete: false,
  });
  assert.deepEqual(answerSequence(sequence, 0, 40), {
    correct: true,
    position: 1,
    complete: false,
  });
  assert.deepEqual(answerSequence(sequence, 1, 64), {
    correct: false,
    position: 1,
    complete: false,
  });
  assert.deepEqual(answerSequence(sequence, 2, 50), {
    correct: true,
    position: 3,
    complete: true,
  });
  assert.deepEqual(answerSequence(sequence, 3, 50), {
    correct: false,
    position: 3,
    complete: true,
  });
});
