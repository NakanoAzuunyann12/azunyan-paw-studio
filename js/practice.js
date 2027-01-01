// Practice room: timer, target harian, log sesi, streak, grafik 7 hari.
// Fungsi statistik murni diekspor untuk pengujian Node.
import { exportData, importData } from './data-transfer.js';

export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(key, delta) {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d + delta);
  return dateKey(date);
}

export function minutesOn(sessions, key) {
  return sessions.filter((s) => s.date === key).reduce((sum, s) => sum + s.minutes, 0);
}

export function totalMinutes(sessions) {
  return sessions.reduce((sum, s) => sum + s.minutes, 0);
}

/** Streak hari berlatih berturut-turut sampai hari ini (atau kemarin bila hari ini belum). */
export function computeStreak(sessions, today = dateKey()) {
  const days = new Set(sessions.filter((s) => s.minutes > 0).map((s) => s.date));
  let cursor = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function lastNDays(sessions, n = 7, today = dateKey()) {
  return Array.from({ length: n }, (_, i) => {
    const key = addDays(today, i - (n - 1));
    return { date: key, minutes: minutesOn(sessions, key) };
  });
}

const FOCUS_OPTIONS = ['Chord', 'Skala', 'Ritme', 'Teknik', 'Teori', 'Lagu', 'Bebas'];

/**
 * Saring data latihan tersimpan sebelum dipakai statistik.
 * Data lama atau yang teredit manual tidak boleh membuat total jadi NaN
 * atau log sesi menampilkan fokus di luar pilihan yang ada di UI.
 */
export function normalizePracticeState(saved) {
  const seenIds = new Set();
  const sessions = Array.isArray(saved?.sessions)
    ? saved.sessions.flatMap((session, index) => {
      const rawMinutes = Number(session?.minutes);
      const [year, month, day] = String(session?.date ?? '').split('-').map(Number);
      const validDate = dateKey(new Date(year, month - 1, day)) === session?.date;
      if (!validDate || !Number.isFinite(rawMinutes)) return [];
      // Batasnya sama dengan input UI dan target harian, maksimal 600 menit.
      // Nilai raksasa yang finite dijepit ke 600 supaya sesinya tidak hilang,
      // sedangkan Infinity sudah dibuang di atas karena tidak bisa dijepit.
      const minutes = Math.min(600, Math.round(rawMinutes));
      if (!(minutes > 0)) return [];

      let id = Number(session.id);
      if (!Number.isFinite(id) || seenIds.has(id)) id = index + 1;
      while (seenIds.has(id)) id += 1;
      seenIds.add(id);

      return [{
        id,
        date: session.date,
        minutes,
        focus: FOCUS_OPTIONS.includes(session.focus) ? session.focus : 'Bebas',
      }];
    })
    : [];
  const target = Math.min(600, Math.max(1, Math.round(Number(saved?.target)) || 20));
  return { sessions, target };
}

const STORAGE_KEY = 'azunyan-paw-studio:practice';
const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function loadState() {
  try {
    return normalizePracticeState(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch { /* abaikan */ }
  return { sessions: [], target: 20 };
}

export function initPractice(root) {
  const timerDisplay = root.querySelector('#practice-timer');
  const toggleBtn = root.querySelector('#practice-toggle');
  const resetBtn = root.querySelector('#practice-reset');
  const saveBtn = root.querySelector('#practice-save');
  const focusSelect = root.querySelector('#practice-focus');
  const manualMinutes = root.querySelector('#practice-manual');
  const manualBtn = root.querySelector('#practice-manual-add');
  const targetInput = root.querySelector('#practice-target');
  const statsBox = root.querySelector('#practice-stats');
  const chartBox = root.querySelector('#practice-chart');
  const logBox = root.querySelector('#practice-log');
  const exportBtn = root.querySelector('#practice-export');
  const importInput = root.querySelector('#practice-import');
  const status = root.querySelector('#practice-status');

  let state = loadState();
  targetInput.value = state.target;

  let elapsedSec = 0;
  let timer = null;
  let startedAt = null;

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* abaikan */ }
  }
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function renderTimer() { timerDisplay.textContent = formatTime(elapsedSec); }

  function renderStats() {
    const today = dateKey();
    const todayMin = minutesOn(state.sessions, today);
    const streak = computeStreak(state.sessions, today);
    const pct = Math.min(100, Math.round((todayMin / Math.max(1, state.target)) * 100));
    statsBox.innerHTML = `
      <div class="stat"><strong>${todayMin}</strong><span>menit hari ini</span></div>
      <div class="stat"><strong>${streak}</strong><span>hari streak</span></div>
      <div class="stat"><strong>${totalMinutes(state.sessions)}</strong><span>total menit</span></div>
      <div class="stat"><strong>${state.sessions.length}</strong><span>sesi tercatat</span></div>
      <div class="target-progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"
        aria-label="Progress target harian">
        <div style="width:${pct}%"></div>
      </div>
      <p class="target-label">Target hari ini: ${todayMin}/${state.target} menit (${pct}%)${pct >= 100 ? ', tercapai' : ''}</p>`;

    const days = lastNDays(state.sessions, 7, today);
    const max = Math.max(10, ...days.map((d) => d.minutes));
    chartBox.innerHTML = days.map((d) => {
      const [y, m, day] = d.date.split('-').map(Number);
      const label = DAY_LABELS[new Date(y, m - 1, day).getDay()];
      const height = Math.max(3, Math.round((d.minutes / max) * 100));
      return `<div class="chart-col" title="${d.date}: ${d.minutes} menit">
        <span class="chart-value">${d.minutes || ''}</span>
        <div class="chart-bar${d.date === today ? ' today' : ''}" style="height:${height}%"></div>
        <span class="chart-label">${label}</span>
      </div>`;
    }).join('');

    const recent = [...state.sessions].reverse().slice(0, 8);
    logBox.innerHTML = recent.length ? recent.map((s) => `
      <li>
        <span>${s.date} · ${s.minutes} menit · ${s.focus}</span>
        <button type="button" data-delete="${s.id}" aria-label="Hapus sesi ${s.date} ${s.focus}">Hapus</button>
      </li>`).join('') : '<li class="empty">Belum ada sesi tercatat</li>';
  }

  function addSession(minutes, focus) {
    if (!(minutes > 0)) {
      status.textContent = 'Durasi harus lebih dari 0 menit ya.';
      return;
    }
    state.sessions.push({ id: Date.now(), date: dateKey(), minutes: Math.round(minutes), focus });
    persist();
    renderStats();
    status.textContent = `Sesi ${Math.round(minutes)} menit (${focus}) tercatat`;
  }

  toggleBtn.addEventListener('click', () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      toggleBtn.textContent = 'Lanjut';
      toggleBtn.setAttribute('aria-pressed', 'false');
    } else {
      startedAt = Date.now() - elapsedSec * 1000;
      timer = setInterval(() => {
        elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
        renderTimer();
      }, 250);
      toggleBtn.textContent = 'Jeda';
      toggleBtn.setAttribute('aria-pressed', 'true');
    }
  });
  resetBtn.addEventListener('click', () => {
    clearInterval(timer);
    timer = null;
    elapsedSec = 0;
    renderTimer();
    toggleBtn.textContent = 'Mulai latihan';
    toggleBtn.setAttribute('aria-pressed', 'false');
  });
  saveBtn.addEventListener('click', () => {
    const minutes = Math.max(1, Math.round(elapsedSec / 60));
    if (elapsedSec < 20) {
      status.textContent = 'Latih dulu sebentar, baru simpan sesinya';
      return;
    }
    addSession(minutes, focusSelect.value);
    resetBtn.click();
  });
  manualBtn.addEventListener('click', () => {
    addSession(Number(manualMinutes.value), focusSelect.value);
    manualMinutes.value = '';
  });
  targetInput.addEventListener('change', () => {
    state.target = Math.min(600, Math.max(1, Math.round(Number(targetInput.value)) || 20));
    targetInput.value = state.target;
    persist();
    renderStats();
  });
  logBox.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-delete]');
    if (!btn) return;
    state.sessions = state.sessions.filter((s) => s.id !== Number(btn.dataset.delete));
    persist();
    renderStats();
  });

    exportBtn?.addEventListener('click', () => {
      let lessonsDone = [];
      try { lessonsDone = JSON.parse(localStorage.getItem('azunyan-paw-studio:lessons') ?? '[]'); } catch { lessonsDone = []; }
      const blob = new Blob([exportData({ practice: state, lessonsDone })], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'azunyan-paw-studio-' + dateKey() + '.json';
      link.click();
      URL.revokeObjectURL(url);
      status.textContent = 'Data latihan diekspor sebagai JSON.';
    });

    importInput?.addEventListener('change', async () => {
      const file = importInput.files?.[0];
      if (!file) return;
      const result = importData(await file.text());
      importInput.value = '';
      if (!result.ok) {
        status.textContent = result.error;
        return;
      }
      state = result.practice;
      targetInput.value = String(state.target);
      persist();
      try { localStorage.setItem('azunyan-paw-studio:lessons', JSON.stringify(result.lessonsDone)); } catch { /* abaikan */ }
      renderStats();
      status.textContent = 'Data berhasil diimpor. Muat ulang halaman untuk melihat progress pelajaran.';
    });

    renderTimer();
    renderStats();
}
