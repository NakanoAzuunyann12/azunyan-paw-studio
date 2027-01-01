import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS } from '../js/lessons.js';
import { TOOL_BY_FOCUS, clampStep, lessonSteps } from '../js/lesson-guide.js';

test('setiap pelajaran punya empat langkah dengan alat sesuai fokus', () => {
  assert.equal(LESSONS.length, 12);
  for (const lesson of LESSONS) {
    const steps = lessonSteps(lesson);
    assert.equal(steps.length, 4, lesson.id);
    assert.ok(TOOL_BY_FOCUS[lesson.focus], lesson.focus);
    assert.ok(steps[0].body.includes(TOOL_BY_FOCUS[lesson.focus]), lesson.id);
    assert.equal(steps[1].body, lesson.desc);
    assert.ok(steps[2].body.includes(lesson.title), lesson.id);
    assert.match(steps[3].body, /centang/);
  }
});

test('clampStep menjepit langkah di awal dan akhir', () => {
  assert.equal(clampStep(-2, 4), 0);
  assert.equal(clampStep(0, 4), 0);
  assert.equal(clampStep(2, 4), 2);
  assert.equal(clampStep(9, 4), 3);
  assert.equal(clampStep(1, 0), 0);
});

test('lessonSteps aman untuk pelajaran kosong dan fokus tak dikenal', () => {
  assert.deepEqual(lessonSteps(null), []);
  const steps = lessonSteps({
    title: 'Pelajaran contoh',
    focus: 'Fokus baru',
    minutes: 5,
    desc: 'Penjelasan contoh.',
  });
  assert.equal(steps.length, 4);
  assert.match(steps[0].body, /alat-alat di studio ini/);
});

test('petunjuk alat mengarah ke panel atau tab yang tepat untuk tiap fokus', () => {
  assert.deepEqual(TOOL_BY_FOCUS, {
    'Teknik dasar': 'gitar playable di panel Gitar',
    Tuner: 'tuner di tab Tuner',
    Chord: 'pustaka chord di panel Chord',
    Ritme: 'metronome di tab Metronome',
    Skala: 'fretboard di panel Fretboard',
    Teknik: 'gitar playable di panel Gitar',
    Teori: 'fretboard di panel Fretboard',
    Telinga: 'latihan telinga di panel Telinga',
    Proyek: 'sequencer di tab Sequencer',
  });
});
