// Ear training: tebak interval naik dan kualitas chord.
// Logika soal murni dan menerima rng supaya bisa diuji deterministik.
import { midiToFreq, noteName } from './music-theory.js';

export const INTERVALS = [
  { semitones: 1, name: 'Minor 2' },
  { semitones: 2, name: 'Mayor 2' },
  { semitones: 3, name: 'Minor 3' },
  { semitones: 4, name: 'Mayor 3' },
  { semitones: 5, name: 'Perfect 4' },
  { semitones: 6, name: 'Tritone' },
  { semitones: 7, name: 'Perfect 5' },
  { semitones: 8, name: 'Minor 6' },
  { semitones: 9, name: 'Mayor 6' },
  { semitones: 10, name: 'Minor 7' },
  { semitones: 11, name: 'Mayor 7' },
  { semitones: 12, name: 'Oktaf' },
];

export const CHORD_QUALITIES = [
  { id: 'major', name: 'Mayor', intervals: [0, 4, 7] },
  { id: 'minor', name: 'Minor', intervals: [0, 3, 7] },
  { id: 'dominant7', name: 'Dominant 7', intervals: [0, 4, 7, 10] },
  { id: 'major7', name: 'Major 7', intervals: [0, 4, 7, 11] },
  { id: 'minor7', name: 'Minor 7', intervals: [0, 3, 7, 10] },
];

function pick(rng, items) {
  const index = Math.min(items.length - 1, Math.max(0, Math.floor(rng() * items.length)));
  return items[index];
}

function randomRoot(rng, min, max) {
  return min + Math.min(max - min, Math.max(0, Math.floor(rng() * (max - min + 1))));
}

export function makeIntervalQuestion(rng = Math.random) {
  const interval = pick(rng, INTERVALS);
  const root = randomRoot(rng, 52, 64);
  return {
    mode: 'interval',
    root,
    interval,
    notes: [root, root + interval.semitones],
    answer: interval.name,
  };
}

export function makeChordQuestion(rng = Math.random) {
  const quality = pick(rng, CHORD_QUALITIES);
  const root = randomRoot(rng, 48, 60);
  return {
    mode: 'chord',
    root,
    quality,
    notes: quality.intervals.map((interval) => root + interval),
    answer: quality.name,
  };
}

export function makeQuestion(mode, rng = Math.random) {
  return mode === 'chord' ? makeChordQuestion(rng) : makeIntervalQuestion(rng);
}

export function optionsFor(question) {
  const mode = typeof question === 'string' ? question : question?.mode;
  const items = mode === 'chord' ? CHORD_QUALITIES : INTERVALS;
  return items.map((item) => item.name);
}

function cleanCount(value) {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

export function normalizeScore(value) {
  if (!value || typeof value !== 'object') {
    return { answered: 0, correct: 0, streak: 0 };
  }
  const answered = cleanCount(value.answered);
  const correct = Math.min(answered, cleanCount(value.correct));
  const streak = Math.min(correct, cleanCount(value.streak));
  return { answered, correct, streak };
}

export function initEarTraining(root, audio) {
  const modeSelect = root.querySelector('#ear-mode');
  const playButton = root.querySelector('#ear-play');
  const nextButton = root.querySelector('#ear-next');
  const optionsBox = root.querySelector('#ear-options');
  const status = root.querySelector('#ear-status');
  const scoreBox = root.querySelector('#ear-score');
  if (!modeSelect || !playButton || !nextButton || !optionsBox || !status || !scoreBox) return;

  let score = normalizeScore(null);
  let question = null;
  let answered = false;

  function renderScore() {
    scoreBox.textContent = `Skor ${score.correct}/${score.answered} · Rentetan ${score.streak}`;
  }

  function playQuestion() {
    if (!question) return;
    const start = audio.now + 0.05;
    question.notes.forEach((midi, index) => {
      audio.pluck(midiToFreq(midi), { when: start + index * 0.55 });
    });
    if (question.mode === 'chord') {
      const togetherAt = start + question.notes.length * 0.55;
      question.notes.forEach((midi) => {
        audio.pluck(midiToFreq(midi), { when: togetherAt });
      });
    }
  }

  function answer(option, button) {
    if (answered || !question) return;
    answered = true;
    const isCorrect = option === question.answer;
    score = normalizeScore({
      answered: score.answered + 1,
      correct: score.correct + (isCorrect ? 1 : 0),
      streak: isCorrect ? score.streak + 1 : 0,
    });
    optionsBox.querySelectorAll('button').forEach((item) => {
      item.disabled = true;
      item.setAttribute('aria-pressed', String(item === button));
    });
    const detail = question.mode === 'chord'
      ? `Chord ${noteName(question.root)} ${question.answer}.`
      : `${noteName(question.notes[0])} ke ${noteName(question.notes[1])} adalah ${question.answer}.`;
    status.textContent = isCorrect ? `Benar! ${detail}` : `Belum tepat. ${detail}`;
    renderScore();
  }

  function renderOptions() {
    optionsBox.replaceChildren();
    optionsFor(question).forEach((option) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.textContent = option;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => answer(option, button));
      optionsBox.append(button);
    });
  }

  function newQuestion() {
    question = makeQuestion(modeSelect.value);
    answered = false;
    renderOptions();
    status.textContent = question.mode === 'chord'
      ? 'Dengarkan chord-nya, lalu pilih kualitasnya. Boleh diputar ulang sebelum menjawab.'
      : 'Dengarkan dua nadanya, lalu pilih intervalnya. Boleh diputar ulang sebelum menjawab.';
    renderScore();
  }

  playButton.addEventListener('click', playQuestion);
  nextButton.addEventListener('click', newQuestion);
  modeSelect.addEventListener('change', newQuestion);
  newQuestion();
}
