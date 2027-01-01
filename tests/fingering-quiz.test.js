import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSrs, nextChord, reviewChord } from '../js/fingering-quiz.js';

test('state rusak disaring: chord asing dan angka rusak dibuang', () => {
  const clean = normalizeSrs({
    C: { box: 2, dueDay: 10 },
    Xyz: { box: 1, dueDay: 10 },
    G: { box: 'rusak', dueDay: 10 },
    Am: { box: 1, dueDay: -3 },
    F: null,
  }, ['C', 'G', 'Am', 'F']);
  assert.deepEqual(clean, { C: { box: 2, dueDay: 10 } });
  assert.deepEqual(normalizeSrs(null), {});
  assert.deepEqual(normalizeSrs('rusak'), {});
});

test('ingat naik kotak dan dijadwalkan +1 hari', () => {
  const state = reviewChord({}, 'C', true, 100);
  assert.deepEqual(state.C, { box: 1, dueDay: 101 });
});

test('lupa kembali ke kotak awal', () => {
  const state = reviewChord({ C: { box: 3, dueDay: 90 } }, 'C', false, 100);
  assert.deepEqual(state.C, { box: 0, dueDay: 100 });
});

test('chord jatuh tempo muncul sebelum chord baru', () => {
  const state = { G: { box: 1, dueDay: 99 } };
  assert.equal(nextChord(state, ['C', 'G', 'Am'], 100), 'G');
  assert.equal(nextChord({}, ['C', 'G', 'Am'], 100), 'C');
});
