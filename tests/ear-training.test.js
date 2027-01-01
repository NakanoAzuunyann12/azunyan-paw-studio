import test from 'node:test';
import assert from 'node:assert/strict';
import {
  makeChordQuestion,
  makeIntervalQuestion,
  normalizeScore,
  optionsFor,
} from '../js/ear-training.js';

function sequenceRng(values) {
  let index = 0;
  return () => values[Math.min(index++, values.length - 1)];
}

test('soal interval deterministik dari rng', () => {
  const question = makeIntervalQuestion(() => 0);
  assert.equal(question.mode, 'interval');
  assert.equal(question.answer, 'Minor 2');
  assert.equal(question.root, 52);
  assert.deepEqual(question.notes, [52, 53]);
});

test('soal chord Minor 7 punya nada yang benar', () => {
  const question = makeChordQuestion(sequenceRng([0.99, 0]));
  assert.equal(question.mode, 'chord');
  assert.equal(question.answer, 'Minor 7');
  assert.equal(question.root, 48);
  assert.deepEqual(question.quality.intervals, [0, 3, 7, 10]);
  assert.deepEqual(question.notes, [48, 51, 55, 58]);
});

test('pilihan jawaban lengkap tanpa duplikat', () => {
  const intervalOptions = optionsFor('interval');
  assert.equal(intervalOptions.length, 12);
  assert.equal(new Set(intervalOptions).size, 12);
  assert.equal(intervalOptions[0], 'Minor 2');
  assert.equal(intervalOptions.at(-1), 'Oktaf');

  const chordOptions = optionsFor('chord');
  assert.deepEqual(chordOptions, ['Mayor', 'Minor', 'Dominant 7', 'Major 7', 'Minor 7']);
  assert.equal(new Set(chordOptions).size, chordOptions.length);
});

test('skor rusak disaring jadi aman', () => {
  assert.deepEqual(normalizeScore(null), { answered: 0, correct: 0, streak: 0 });
  assert.deepEqual(normalizeScore('rusak'), { answered: 0, correct: 0, streak: 0 });
  assert.deepEqual(
    normalizeScore({ answered: 'banyak', correct: -2, streak: Number.NaN }),
    { answered: 0, correct: 0, streak: 0 },
  );
  assert.deepEqual(
    normalizeScore({ answered: 2, correct: 5, streak: 9 }),
    { answered: 2, correct: 2, streak: 2 },
  );
  assert.deepEqual(
    normalizeScore({ answered: 4.9, correct: 3.5, streak: 2.2 }),
    { answered: 4, correct: 3, streak: 2 },
  );
});
