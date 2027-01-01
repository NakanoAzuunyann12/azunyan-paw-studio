// Ekspor dan impor data latihan sebagai JSON berversi.
import { normalizeDone } from './lessons.js';
import { normalizePracticeState } from './practice.js';

export const DATA_VERSION = 1;

/** Bungkus data latihan dan progress pelajaran jadi JSON siap unduh. */
export function exportData({ practice, lessonsDone }, now = new Date()) {
  return JSON.stringify({
    app: 'azunyan-paw-studio',
    version: DATA_VERSION,
    exportedAt: now.toISOString(),
    practice: normalizePracticeState(practice),
    lessonsDone: [...normalizeDone(lessonsDone)],
  }, null, 2);
}

/**
 * Baca JSON impor dan saring dengan aturan yang sama seperti data tersimpan.
 * File rusak atau bukan dari studio ini ditolak, data lama tidak disentuh.
 */
export function importData(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'File-nya bukan JSON yang valid, data lamamu tetap aman.' };
  }
  if (parsed?.app !== 'azunyan-paw-studio' || parsed?.version !== DATA_VERSION) {
    return { ok: false, error: 'File ini bukan ekspor Azunyan Paw Studio versi yang dikenal, data lamamu tetap aman.' };
  }
  return {
    ok: true,
    practice: normalizePracticeState(parsed.practice),
    lessonsDone: [...normalizeDone(parsed.lessonsDone)],
  };
}
