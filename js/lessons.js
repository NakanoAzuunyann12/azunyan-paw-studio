// Kurikulum bertahap 12 pelajaran dengan checklist tersimpan.

export const LESSONS = [
  { id: 'postur', level: 'Pemula', title: 'Postur & memegang gitar', minutes: 10, focus: 'Teknik dasar', desc: 'Posisi duduk, sudut gitar, dan tangan yang rileks supaya tidak cepat pegal.' },
  { id: 'senar', level: 'Pemula', title: 'Mengenal 6 senar & menyetem', minutes: 15, focus: 'Tuner', desc: 'Nama senar E-A-D-G-B-E dan cara menyetem dengan tuner di studio ini.' },
  { id: 'chord-dasar', level: 'Pemula', title: 'Chord dasar: Em, Am, C, G', minutes: 25, focus: 'Chord', desc: 'Empat chord terbuka yang membuka ratusan lagu. Latih bentuk jarinya perlahan.' },
  { id: 'pindah-chord', level: 'Pemula', title: 'Pindah chord tanpa berhenti', minutes: 20, focus: 'Chord', desc: 'Transisi C–G–Am–F mengikuti metronome pelan, naikkan tempo bertahap.' },
  { id: 'strumming', level: 'Pemula', title: 'Pola strumming dasar', minutes: 20, focus: 'Ritme', desc: 'Down-down-up-up-down-up dan cara menjaga tangan kanan tetap bergerak.' },
  { id: 'pentatonik', level: 'Menengah', title: 'Pentatonik minor posisi 1', minutes: 25, focus: 'Skala', desc: 'Peta fretboard pentatonik A minor dan riff pertama dari sequencer.' },
  { id: 'barre', level: 'Menengah', title: 'Chord barre F & Bm', minutes: 30, focus: 'Chord', desc: 'Teknik telunjuk sebagai capo hidup, latihan kekuatan tanpa memaksa.' },
  { id: 'fingerpicking', level: 'Menengah', title: 'Fingerpicking pola Travis', minutes: 25, focus: 'Teknik', desc: 'Bass bergantian dengan ibu jari sambil jari lain memetik melodi.' },
  { id: 'teori', level: 'Menengah', title: 'Teori: nada, interval, triad', minutes: 30, focus: 'Teori', desc: 'Kenapa chord mayor terdengar ceria dan minor terdengar sendu.' },
  { id: 'improvisasi', level: 'Lanjutan', title: 'Improvisasi di atas progresi', minutes: 35, focus: 'Skala', desc: 'Frasa tanya-jawab, bending, vibrato, dan ruang bernapas antar nada.' },
  { id: 'ear', level: 'Lanjutan', title: 'Ear training: dengar & tebak', minutes: 20, focus: 'Telinga', desc: 'Mengenali interval dan progresi chord hanya dari pendengaran.' },
  { id: 'lagu', level: 'Lanjutan', title: 'Proyek: aransemen lagu penuh', minutes: 45, focus: 'Proyek', desc: 'Susun intro, verse, chorus, dan outro versimu sendiri. Rekam hasilnya' },
];

const STORAGE_KEY = 'azunyan-paw-studio:lessons';

/** ID lama yang pelajarannya sudah tidak ada tidak ikut menghitung progress. */
export function normalizeDone(saved) {
  const knownIds = new Set(LESSONS.map((lesson) => lesson.id));
  return new Set(Array.isArray(saved) ? saved.filter((id) => knownIds.has(id)) : []);
}

function loadDone() {
  try {
    return normalizeDone(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'));
  } catch {
    return new Set();
  }
}

export function initLessons(root) {
  const list = root.querySelector('#lesson-list');
  const progressBar = root.querySelector('#lesson-progress-bar');
  const progressLabel = root.querySelector('#lesson-progress-label');
  let done = loadDone();

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...done])); } catch { /* abaikan */ }
  }
  function render() {
    const pct = Math.round((done.size / LESSONS.length) * 100);
    progressBar.style.width = `${pct}%`;
    progressBar.parentElement.setAttribute('aria-valuenow', String(pct));
    progressLabel.textContent = `${done.size} dari ${LESSONS.length} pelajaran selesai (${pct}%)`;
    list.innerHTML = LESSONS.map((lesson, i) => `
      <li class="lesson${done.has(lesson.id) ? ' done' : ''}">
        <label>
          <input type="checkbox" data-lesson="${lesson.id}" ${done.has(lesson.id) ? 'checked' : ''}>
          <span class="lesson-body">
            <span class="lesson-head">
              <strong>${i + 1}. ${lesson.title}</strong>
              <span class="lesson-badge">${lesson.level}</span>
            </span>
            <span class="lesson-desc">${lesson.desc}</span>
            <span class="lesson-meta">±${lesson.minutes} menit · Fokus: ${lesson.focus}</span>
          </span>
        </label>
      </li>`).join('');
  }
  list.addEventListener('change', (event) => {
    const box = event.target.closest('[data-lesson]');
    if (!box) return;
    if (box.checked) done.add(box.dataset.lesson);
    else done.delete(box.dataset.lesson);
    persist();
    render();
  });
  root.querySelector('#lesson-reset').addEventListener('click', () => {
    done = new Set();
    persist();
    render();
  });
  render();
}
