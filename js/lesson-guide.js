// Panduan langkah pelajaran: logika murni empat langkah per pelajaran,
// plus pengikatan ke panel Pelajaran (select, prev/next, aria-live).
import { LESSONS } from './lessons.js';

// Alat studio yang paling cocok untuk tiap fokus pelajaran.
export const TOOL_BY_FOCUS = {
  'Teknik dasar': 'gitar playable di panel Gitar',
  Tuner: 'tuner di tab Tuner',
  Chord: 'pustaka chord di panel Chord',
  Ritme: 'metronome di tab Metronome',
  Skala: 'fretboard di panel Fretboard',
  Teknik: 'gitar playable di panel Gitar',
  Teori: 'fretboard di panel Fretboard',
  Telinga: 'latihan telinga di panel Telinga',
  Proyek: 'sequencer di tab Sequencer',
};

// Empat langkah berbahasa awam untuk satu pelajaran.
export function lessonSteps(lesson) {
  if (!lesson) return [];
  const tool = TOOL_BY_FOCUS[lesson.focus] || 'alat-alat di studio ini';
  return [
    {
      title: 'Siapkan alatnya',
      body: `Buka ${tool}. Pelajaran ini fokus ke ${String(lesson.focus || 'latihan').toLowerCase()} dan kira-kira butuh ${lesson.minutes} menit, jadi santai saja.`,
    },
    {
      title: 'Pahami dulu maksudnya',
      body: lesson.desc,
    },
    {
      title: 'Latihan inti',
      body: `Kerjakan bagian utamanya pelan-pelan: ${lesson.title}. Ulangi beberapa kali sampai gerakan tangan terasa lebih ringan, tidak perlu buru-buru.`,
    },
    {
      title: 'Ulangi yang paling sulit, lalu centang',
      body: 'Pilih bagian yang tadi paling sering macet, lalu ulangi sebentar saja. Kalau sudah terasa lebih bisa, centang pelajaran ini di checklist di bawah.',
    },
  ];
}

// Jepit posisi langkah supaya selalu di dalam rentang yang ada.
export function clampStep(step, total) {
  if (!total || total < 1) return 0;
  const value = Math.trunc(step) || 0;
  return Math.min(Math.max(value, 0), total - 1);
}

export function initLessonGuide(panel) {
  const root = panel || document;
  const select = root.querySelector('#lesson-guide-select');
  const stepEl = root.querySelector('#lesson-guide-step');
  const prevBtn = root.querySelector('#lesson-guide-prev');
  const nextBtn = root.querySelector('#lesson-guide-next');
  if (!select || !stepEl || !prevBtn || !nextBtn) return;

  for (const lesson of LESSONS) {
    const option = document.createElement('option');
    option.value = lesson.id;
    option.textContent = `${lesson.level} · ${lesson.title}`;
    select.append(option);
  }

  let lesson = LESSONS[0];
  let stepIndex = 0;

  function render() {
    const steps = lessonSteps(lesson);
    stepIndex = clampStep(stepIndex, steps.length);
    const step = steps[stepIndex];
    stepEl.textContent = step
      ? `Langkah ${stepIndex + 1} dari ${steps.length}: ${step.title}. ${step.body}`
      : '';
    prevBtn.disabled = stepIndex <= 0;
    nextBtn.disabled = stepIndex >= steps.length - 1;
  }

  select.addEventListener('change', () => {
    lesson = LESSONS.find((item) => item.id === select.value) || LESSONS[0];
    stepIndex = 0;
    render();
  });
  prevBtn.addEventListener('click', () => {
    stepIndex -= 1;
    render();
  });
  nextBtn.addEventListener('click', () => {
    stepIndex += 1;
    render();
  });

  render();
}
