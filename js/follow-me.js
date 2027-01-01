import { TUNING, midiName, midiToFreq } from './music-theory.js';

export const FOLLOW_LENGTH = 6;
const NOTE_INTERVAL_MS = 520;

export function makeSequence(rng = Math.random, length = FOLLOW_LENGTH) {
  return Array.from({ length }, () => {
    const index = Math.min(TUNING.length - 1, Math.floor(rng() * TUNING.length));
    return TUNING[index].midi;
  });
}

export function answerSequence(sequence, position, midi) {
  if (position >= sequence.length) {
    return { correct: false, position, complete: true };
  }
  const correct = sequence[position] === midi;
  const nextPosition = correct ? position + 1 : position;
  return { correct, position: nextPosition, complete: nextPosition >= sequence.length };
}

export function initFollowMe({ audio }) {
  const startButton = document.getElementById('follow-start');
  const replayButton = document.getElementById('follow-replay');
  const status = document.getElementById('follow-status');
  if (!startButton || !replayButton || !status) return;

  let sequence = [];
  let position = 0;
  let mistakes = 0;
  let listening = false;
  let playbackToken = 0;

  function playSequence() {
    const token = ++playbackToken;
    listening = false;
    replayButton.disabled = true;
    status.textContent = 'Dengarkan urutannya…';
    sequence.forEach((midi, index) => {
      setTimeout(() => {
        if (token !== playbackToken) return;
        audio.pluck(midiToFreq(midi));
        status.textContent = `Nada ${index + 1} dari ${sequence.length}: ${midiName(midi)}`;
      }, index * NOTE_INTERVAL_MS);
    });
    setTimeout(() => {
      if (token !== playbackToken) return;
      listening = true;
      replayButton.disabled = false;
      status.textContent = 'Giliranmu: petik ulang urutannya dari awal.';
    }, sequence.length * NOTE_INTERVAL_MS);
  }

  startButton.addEventListener('click', () => {
    sequence = makeSequence();
    position = 0;
    mistakes = 0;
    playSequence();
  });

  replayButton.addEventListener('click', () => {
    if (!sequence.length) return;
    position = 0;
    playSequence();
  });

  document.querySelectorAll('.guitar-string').forEach((stringButton) => {
    stringButton.addEventListener('click', () => {
      if (!listening) return;
      const result = answerSequence(sequence, position, Number(stringButton.dataset.midi));
      if (!result.correct) {
        mistakes += 1;
        status.textContent = `Belum pas, tapi kemajuanmu aman (${position} dari ${sequence.length}). Coba lagi — salah sejauh ini: ${mistakes}.`;
        return;
      }
      position = result.position;
      if (result.complete) {
        listening = false;
        status.textContent = mistakes === 0
          ? 'Selesai! Urutannya pas semua, tanpa salah. Keren 🐾'
          : `Selesai! Urutan lengkap dengan ${mistakes} kali salah — tetap tuntas, bagus 🐾`;
      } else {
        status.textContent = `Benar, ${position} dari ${sequence.length}. Lanjut…`;
      }
    });
  });
}
