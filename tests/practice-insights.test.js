import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampWeeklyTarget,
  earnedBadges,
  monthlySummary,
  weekMinutes,
  weekStart,
} from '../js/practice-insights.js';

test('minggu berjalan Senin sampai Minggu dan target mingguan dijepit', () => {
  assert.equal(weekStart('2026-12-28'), '2026-12-28');
  assert.equal(weekStart('2027-01-03'), '2026-12-28');
  assert.equal(weekStart('bukan-tanggal'), null);

  const sessions = [
    { date: '2026-12-27', minutes: 99 },
    { date: '2026-12-28', minutes: 30 },
    { date: '2027-01-03', minutes: 20 },
    { date: '2027-01-04', minutes: 99 },
    { date: '2027-02-30', minutes: 99 },
    { date: '2027-01-02', minutes: 'rusak' },
    null,
  ];
  assert.equal(weekMinutes(sessions, '2027-01-03'), 50);
  assert.equal(weekMinutes('rusak', '2027-01-03'), 0);

  assert.equal(clampWeeklyTarget(0), 10);
  assert.equal(clampWeeklyTarget(99999), 4200);
  assert.equal(clampWeeklyTarget('rusak'), 140);
  assert.equal(clampWeeklyTarget(141.6), 142);
});

test('ringkasan bulan menghitung menit sesi dan hari aktif dari data bersih', () => {
  const sessions = [
    { date: '2026-12-31', minutes: 99 },
    { date: '2027-01-01', minutes: 30 },
    { date: '2027-01-01', minutes: 15 },
    { date: '2027-01-02', minutes: 20 },
    { date: '2027-01-03', minutes: -5 },
    { date: '2027-01-20', minutes: 99 },
    { minutes: 99 },
  ];
  assert.deepEqual(monthlySummary(sessions, '2027-01-10'), {
    minutes: 65,
    sessions: 3,
    activeDays: 2,
  });
  assert.deepEqual(monthlySummary(null, '2027-01-10'), {
    minutes: 0,
    sessions: 0,
    activeDays: 0,
  });
});

test('lencana hanya terbuka dari sesi nyata yang valid', () => {
  assert.deepEqual(earnedBadges([], '2027-01-10'), []);
  assert.deepEqual(earnedBadges([{ date: 'rusak', minutes: 999 }], '2027-01-10'), []);
  assert.deepEqual(
    earnedBadges([{ date: '2027-01-01', minutes: 10 }], '2027-01-10').map((badge) => badge.id),
    ['first-session'],
  );

  const sessions = Array.from({ length: 7 }, (_, index) => ({
    date: `2027-01-0${index + 1}`,
    minutes: 80,
  }));
  assert.deepEqual(
    earnedBadges(sessions, '2027-01-10').map((badge) => badge.id),
    ['first-session', 'minutes-100', 'minutes-500', 'streak-3', 'streak-7'],
  );
});
