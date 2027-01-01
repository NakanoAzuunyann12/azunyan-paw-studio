import assert from 'node:assert/strict';
import test from 'node:test';

import { exportData, importData } from '../js/data-transfer.js';

test('ekspor lalu impor mengembalikan data yang sama', () => {
  const text = exportData({
    practice: {
      sessions: [{ id: 1, date: '2027-01-01', minutes: 30, focus: 'Chord' }],
      target: 45,
    },
    lessonsDone: ['postur', 'senar'],
  }, new Date('2027-01-02T00:00:00Z'));
  const result = importData(text);
  assert.equal(result.ok, true);
  assert.deepEqual(result.practice, {
    sessions: [{ id: 1, date: '2027-01-01', minutes: 30, focus: 'Chord' }],
    target: 45,
  });
  assert.deepEqual(result.lessonsDone, ['postur', 'senar']);
});

test('impor menyaring data rusak seperti data tersimpan', () => {
  const text = JSON.stringify({
    app: 'azunyan-paw-studio',
    version: 1,
    practice: {
      sessions: [
        { id: 1, date: '2027-02-31', minutes: 30, focus: 'Chord' },
        { id: 2, date: '2027-01-01', minutes: 999999, focus: 'Fokus asing' },
        { id: 2, date: '2027-01-01', minutes: 10, focus: 'Skala' },
      ],
      target: 9999,
    },
    lessonsDone: ['postur', 'pelajaran-lama'],
  });
  const result = importData(text);
  assert.equal(result.ok, true);
  assert.equal(result.practice.sessions.length, 2);
  assert.equal(result.practice.sessions[0].minutes, 600);
  assert.equal(result.practice.sessions[0].focus, 'Bebas');
  assert.notEqual(result.practice.sessions[0].id, result.practice.sessions[1].id);
  assert.equal(result.practice.target, 600);
  assert.deepEqual(result.lessonsDone, ['postur']);
});

test('file rusak atau asing ditolak tanpa data', () => {
  assert.equal(importData('bukan json').ok, false);
  assert.equal(importData('{"app":"lain","version":1}').ok, false);
  assert.equal(importData('{"app":"azunyan-paw-studio","version":99}').ok, false);
  assert.match(importData('bukan json').error, /tetap aman/);
});
