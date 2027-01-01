import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STEPS, ROW_NOTES, PRESETS, createEmptyPattern, toggleStep, patternFromStrings,
  randomPattern, serializePattern, deserializePattern,
  SLOT_IDS, MAX_CHAIN_BARS, normalizeChain, chainSlotAt,
} from '../js/sequencer.js';
import {
  dateKey, addDays, minutesOn, totalMinutes, computeStreak, lastNDays,
} from '../js/practice.js';
import { beatIntervalMs, isAccentBeat, clampBpm } from '../js/metronome.js';

test('pattern kosong dan toggle immutable', () => {
  const empty = createEmptyPattern();
  assert.equal(empty.length, ROW_NOTES.length);
  assert.ok(empty.every((row) => row.length === STEPS && row.every((v) => !v)));
  const toggled = toggleStep(empty, 0, 0);
  assert.equal(toggled[0][0], true);
  assert.equal(empty[0][0], false, 'pattern asli tidak berubah');
});

test('preset valid dan serialisasi bolak-balik', () => {
  for (const preset of PRESETS) {
    const pattern = patternFromStrings(preset.lines);
    assert.equal(pattern.length, ROW_NOTES.length, preset.id);
    assert.ok(pattern.some((row) => row.some(Boolean)), preset.id);
    assert.deepEqual(deserializePattern(serializePattern(pattern)), pattern);
  }
  assert.deepEqual(deserializePattern(''), createEmptyPattern());
  assert.deepEqual(deserializePattern(null), createEmptyPattern());
});

test('rantai lagu dinormalisasi ke slot A-D maks 16 bar', () => {
  assert.deepEqual(SLOT_IDS, ['A', 'B', 'C', 'D']);
  assert.equal(normalizeChain(' a a b a x e 123 '), 'AABA');
  assert.equal(normalizeChain('abcdabcdabcdabcdabcd'), 'ABCDABCDABCDABCD');
  assert.equal(normalizeChain('abcdabcdabcdabcdabcd').length, MAX_CHAIN_BARS);
  assert.equal(normalizeChain(''), '');
  assert.equal(normalizeChain(null), '');
});

test('slot rantai berpindah tiap bar dan berputar', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((bar) => chainSlotAt('AABA', bar)), ['A', 'A', 'B', 'A', 'A', 'A']);
  assert.equal(chainSlotAt('AB', -1), 'B');
  assert.equal(chainSlotAt('', 3), 'A');
  assert.equal(chainSlotAt(null, 0), 'A');
});

test('random pattern dengan rng deterministik', () => {
  let seed = 42;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const pattern = randomPattern(rng, 0.3);
  assert.equal(pattern.length, ROW_NOTES.length);
  const active = pattern.flat().filter(Boolean).length;
  assert.ok(active > 5 && active < 90, `sel aktif: ${active}`);
});

const sessions = [
  { id: 1, date: '2026-12-28', minutes: 20, focus: 'Chord' },
  { id: 2, date: '2026-12-29', minutes: 15, focus: 'Skala' },
  { id: 3, date: '2026-12-29', minutes: 10, focus: 'Ritme' },
  { id: 4, date: '2026-12-30', minutes: 30, focus: 'Lagu' },
];

test('statistik latihan: menit, total, streak', () => {
  assert.equal(minutesOn(sessions, '2026-12-29'), 25);
  assert.equal(totalMinutes(sessions), 75);
  assert.equal(computeStreak(sessions, '2026-12-30'), 3);
  assert.equal(computeStreak(sessions, '2026-12-31'), 3, 'streak bertahan bila hari ini belum latihan');
  assert.equal(computeStreak(sessions, '2027-01-05'), 0);
  assert.equal(computeStreak([], '2026-12-30'), 0);
});

test('grafik 7 hari terakhir', () => {
  const days = lastNDays(sessions, 7, '2026-12-30');
  assert.equal(days.length, 7);
  assert.equal(days[6].date, '2026-12-30');
  assert.equal(days[6].minutes, 30);
  assert.equal(days[0].minutes, 0);
});

test('dateKey dan addDays melewati pergantian tahun', () => {
  assert.equal(dateKey(new Date(2026, 11, 30)), '2026-12-30');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
});

test('metronome: interval, aksen, clamp', () => {
  assert.equal(beatIntervalMs(60, '4/4'), 1000);
  assert.equal(beatIntervalMs(120, '6/8'), 250);
  assert.equal(isAccentBeat(0, '4/4'), true);
  assert.equal(isAccentBeat(2, '4/4'), false);
  assert.equal(isAccentBeat(3, '6/8'), true);
  assert.equal(clampBpm(500), 240);
  assert.equal(clampBpm(10), 30);
  assert.equal(clampBpm('abc'), 90);
});
