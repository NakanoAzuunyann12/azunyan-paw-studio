import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePracticeState } from '../js/practice.js';
import { LESSONS, normalizeDone } from '../js/lessons.js';

test('data latihan tersimpan disaring sebelum masuk statistik', () => {
  const state = normalizePracticeState({
    target: 9999,
    sessions: [
      { id: 10, date: '2026-12-30', minutes: 20.4, focus: 'Chord' },
      { id: 10, date: '2026-12-31', minutes: '15', focus: '<b>Lagu</b>' },
      { id: 11, date: '2026-02-31', minutes: 30, focus: 'Skala' },
      { id: 12, date: '2027-01-01', minutes: 'bukan angka', focus: 'Ritme' },
      null,
    ],
  });

  assert.equal(state.target, 600);
  assert.deepEqual(state.sessions, [
    { id: 10, date: '2026-12-30', minutes: 20, focus: 'Chord' },
    { id: 2, date: '2026-12-31', minutes: 15, focus: 'Bebas' },
  ]);
});

test('minutes raksasa dijepit ke 600 dan Infinity dibuang', () => {
  const state = normalizePracticeState({
    sessions: [
      { id: 1, date: '2027-01-01', minutes: 999999, focus: 'Chord' },
      { id: 2, date: '2027-01-01', minutes: 'Infinity', focus: 'Skala' },
      { id: 3, date: '2027-01-01', minutes: Infinity, focus: 'Ritme' },
      { id: 4, date: '2027-01-01', minutes: 601, focus: 'Lagu' },
    ],
  });

  assert.deepEqual(state.sessions, [
    { id: 1, date: '2027-01-01', minutes: 600, focus: 'Chord' },
    { id: 4, date: '2027-01-01', minutes: 600, focus: 'Lagu' },
  ]);
});

test('data latihan kosong atau rusak kembali ke nilai awal', () => {
  assert.deepEqual(normalizePracticeState(null), { sessions: [], target: 20 });
  assert.deepEqual(normalizePracticeState({ sessions: 'rusak', target: 0 }), {
    sessions: [],
    target: 20,
  });
});

test('progress pelajaran hanya menghitung ID yang masih ada', () => {
  const done = normalizeDone([LESSONS[0].id, 'pelajaran-lama', LESSONS[0].id, null]);
  assert.deepEqual([...done], [LESSONS[0].id]);
  assert.deepEqual([...normalizeDone('rusak')], []);
});
