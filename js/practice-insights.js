// Target mingguan, ringkasan bulan, dan lencana dari sesi latihan nyata.
// Logika hitungnya murni supaya mudah diuji; data rusak selalu disaring.

export const WEEKLY_TARGET_KEY = 'azunyan-paw-studio:weekly-target';
export const DEFAULT_WEEKLY_TARGET = 140;
export const MIN_WEEKLY_TARGET = 10;
export const MAX_WEEKLY_TARGET = 4200;

const PRACTICE_KEY = 'azunyan-paw-studio:practice';
const DAY_MS = 24 * 60 * 60 * 1000;

function dateParts(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return { year: value.getFullYear(), month: value.getMonth(), day: value.getDate() };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const parts = { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) };
  const check = new Date(Date.UTC(parts.year, parts.month, parts.day));
  const valid = check.getUTCFullYear() === parts.year
    && check.getUTCMonth() === parts.month
    && check.getUTCDate() === parts.day;
  return valid ? parts : null;
}

function dayNumber(parts) {
  return Math.floor(Date.UTC(parts.year, parts.month, parts.day) / DAY_MS);
}

function keyFromDayNumber(number) {
  const date = new Date(number * DAY_MS);
  const pad = (part) => String(part).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function referenceDay(value) {
  const parts = dateParts(value ?? new Date());
  return parts ? dayNumber(parts) : null;
}

// Saring sesi yang bentuknya rusak, tanggalnya tidak nyata, menitnya tidak
// masuk akal, atau tanggalnya masih di masa depan dari acuan.
function validSessions(sessions, reference) {
  if (!Array.isArray(sessions)) return [];
  const limit = referenceDay(reference);
  if (limit === null) return [];
  const clean = [];
  for (const session of sessions) {
    if (!session || typeof session !== 'object') continue;
    const parts = dateParts(session.date);
    const minutes = Math.round(Number(session.minutes));
    if (!parts || !Number.isFinite(minutes) || minutes <= 0) continue;
    const day = dayNumber(parts);
    if (day > limit) continue;
    clean.push({ date: keyFromDayNumber(day), day, minutes: Math.min(600, minutes) });
  }
  return clean;
}

export function clampWeeklyTarget(value) {
  const target = Math.round(Number(value));
  if (!Number.isFinite(target)) return DEFAULT_WEEKLY_TARGET;
  return Math.min(MAX_WEEKLY_TARGET, Math.max(MIN_WEEKLY_TARGET, target));
}

// Senin adalah awal minggu; Minggu masih termasuk minggu yang sama.
export function weekStart(value = new Date()) {
  const parts = dateParts(value);
  if (!parts) return null;
  const day = dayNumber(parts);
  const weekday = new Date(day * DAY_MS).getUTCDay();
  const sinceMonday = (weekday + 6) % 7;
  return keyFromDayNumber(day - sinceMonday);
}

export function weekMinutes(sessions, value = new Date()) {
  const startKey = weekStart(value);
  const reference = referenceDay(value);
  if (!startKey || reference === null) return 0;
  const start = dayNumber(dateParts(startKey));
  return validSessions(sessions, value)
    .filter((session) => session.day >= start && session.day <= Math.min(start + 6, reference))
    .reduce((total, session) => total + session.minutes, 0);
}

export function monthlySummary(sessions, value = new Date()) {
  const parts = dateParts(value);
  if (!parts) return { minutes: 0, sessions: 0, activeDays: 0 };
  const inMonth = validSessions(sessions, value).filter((session) => {
    const sessionParts = dateParts(session.date);
    return sessionParts.year === parts.year && sessionParts.month === parts.month;
  });
  return {
    minutes: inMonth.reduce((total, session) => total + session.minutes, 0),
    sessions: inMonth.length,
    activeDays: new Set(inMonth.map((session) => session.date)).size,
  };
}

function longestStreak(sessions) {
  const days = [...new Set(sessions.map((session) => session.day))].sort((a, b) => a - b);
  let longest = 0;
  let current = 0;
  let previous = null;
  for (const day of days) {
    current = previous !== null && day === previous + 1 ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = day;
  }
  return longest;
}

// Lencana hanya dibuka oleh sesi nyata yang lolos saringan di atas.
export function earnedBadges(sessions, value = new Date()) {
  const clean = validSessions(sessions, value);
  const totalMinutes = clean.reduce((total, session) => total + session.minutes, 0);
  const streak = longestStreak(clean);
  const badges = [];
  if (clean.length >= 1) badges.push({ id: 'first-session', label: '🐾 Sesi pertama — langkah awal yang hebat!' });
  if (totalMinutes >= 100) badges.push({ id: 'minutes-100', label: '🎸 100 menit — jarimu makin percaya diri!' });
  if (totalMinutes >= 500) badges.push({ id: 'minutes-500', label: '🌟 500 menit — dedikasi yang luar biasa!' });
  if (streak >= 3) badges.push({ id: 'streak-3', label: '🔥 Streak 3 hari — ritmenya mulai terasa!' });
  if (streak >= 7) badges.push({ id: 'streak-7', label: '🏆 Streak 7 hari — seminggu penuh, keren!' });
  return badges;
}

function loadSessions() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PRACTICE_KEY) || '{}');
    return Array.isArray(parsed?.sessions) ? parsed.sessions : [];
  } catch {
    return [];
  }
}

function loadWeeklyTarget() {
  try {
    return clampWeeklyTarget(localStorage.getItem(WEEKLY_TARGET_KEY) ?? DEFAULT_WEEKLY_TARGET);
  } catch {
    return DEFAULT_WEEKLY_TARGET;
  }
}

export function initPracticeInsights(root) {
  if (!root) return;
  const input = root.querySelector('#practice-weekly-target');
  const refresh = root.querySelector('#practice-insights-refresh');
  const summary = root.querySelector('#practice-insights');
  if (!input || !refresh || !summary) return;

  let target = loadWeeklyTarget();
  input.value = String(target);

  function render() {
    const sessions = loadSessions();
    const now = new Date();
    const minutes = weekMinutes(sessions, now);
    const percent = Math.min(100, Math.round((minutes / target) * 100));
    const month = monthlySummary(sessions, now);
    const badges = earnedBadges(sessions, now);
    const remaining = Math.max(0, target - minutes);

    const weekly = document.createElement('p');
    weekly.textContent = remaining > 0
      ? `Minggu ini (Senin–Minggu): ${minutes} dari ${target} menit (${percent}%). Tinggal ${remaining} menit lagi — sedikit demi sedikit, kamu pasti bisa!`
      : `Minggu ini (Senin–Minggu): ${minutes} dari ${target} menit (${percent}%). Target tercapai, kerja yang hebat! 🎉`;

    const monthly = document.createElement('p');
    monthly.textContent = `Bulan ini: ${month.minutes} menit • ${month.sessions} sesi • ${month.activeDays} hari aktif. Setiap sesi kecil tetap berarti.`;

    const badgeLine = document.createElement('p');
    badgeLine.textContent = badges.length
      ? `Lencana kamu: ${badges.map((badge) => badge.label).join(' ')}`
      : 'Belum ada lencana — satu sesi nyata pertamamu akan membuka lencana pertama. Ayo mulai pelan-pelan, kamu bisa!';

    summary.replaceChildren(weekly, monthly, badgeLine);
  }

  input.addEventListener('change', () => {
    target = clampWeeklyTarget(input.value);
    input.value = String(target);
    try {
      localStorage.setItem(WEEKLY_TARGET_KEY, String(target));
    } catch {
      // Target tetap berlaku untuk sesi ini walau penyimpanan tidak tersedia.
    }
    render();
  });
  refresh.addEventListener('click', render);
  render();
}
