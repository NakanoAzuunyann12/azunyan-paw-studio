// Gitar playable 6 senar: klik/ketuk, keyboard, animasi senar + jejak paw.
import { TUNING, midiToFreq, noteName } from './music-theory.js';
import { audio } from './audio.js';

const KEYS = ['1', '2', '3', '4', '5', '6'];
const RIFF = [52, 55, 57, 59, 57, 55, 52, 50, 52, 55, 64, 62, 59, 57, 55, 52];

function spawnPaw(container, x, y) {
  const paw = document.createElement('span');
  paw.className = 'paw-print';
  paw.textContent = '🐾';
  paw.style.left = `${x}px`;
  paw.style.top = `${y}px`;
  paw.style.transform = `rotate(${Math.random() * 50 - 25}deg)`;
  container.appendChild(paw);
  setTimeout(() => paw.remove(), 1100);
}

export function initGuitar(root) {
  const board = root.querySelector('#guitar-board');
  const nowPlaying = root.querySelector('#guitar-now');
  const buttons = [];

  // Tampilkan senar 1 di atas seperti melihat fretboard dari depan pemain.
  [...TUNING].reverse().forEach((string, displayIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'guitar-string';
    btn.dataset.midi = string.midi;
    btn.setAttribute('aria-label', `Petik senar ${string.string}, nada ${noteName(string.midi)}`);
    btn.innerHTML = `
      <span class="string-label">${string.name}<small>${noteName(string.midi)}</small></span>
      <span class="string-line" style="--thickness:${1 + displayIdx * 0.7}px"></span>
      <span class="string-key" aria-hidden="true">${KEYS[displayIdx]}</span>`;
    const play = (event) => {
      audio.pluck(midiToFreq(string.midi), { velocity: 0.95 });
      btn.classList.remove('vibrating');
      void btn.offsetWidth;
      btn.classList.add('vibrating');
      nowPlaying.textContent = `Senar ${string.string} — ${noteName(string.midi)} (${midiToFreq(string.midi).toFixed(1)} Hz)`;
      const rect = board.getBoundingClientRect();
      const x = event?.clientX ? event.clientX - rect.left : rect.width * (0.3 + Math.random() * 0.4);
      const y = event?.clientY ? event.clientY - rect.top : btn.offsetTop;
      spawnPaw(board, x, y);
    };
    btn.addEventListener('pointerdown', play);
    buttons.push({ btn, play, key: KEYS[displayIdx] });
    board.appendChild(btn);
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName ?? '')) return;
    const hit = buttons.find((b) => b.key === event.key);
    if (hit && !root.hidden) hit.play();
  });

  root.querySelector('#guitar-strum-down').addEventListener('click', () => {
    audio.strum(TUNING.map((s) => midiToFreq(s.midi)), { direction: 'down' });
    nowPlaying.textContent = 'Strum turun — semua senar terbuka 🎸';
  });
  root.querySelector('#guitar-strum-up').addEventListener('click', () => {
    audio.strum(TUNING.map((s) => midiToFreq(s.midi)), { direction: 'up' });
    nowPlaying.textContent = 'Strum naik — semua senar terbuka 🎸';
  });

  let riffTimers = [];
  const riffBtn = root.querySelector('#guitar-riff');
  riffBtn.addEventListener('click', () => {
    if (riffTimers.length) {
      riffTimers.forEach(clearTimeout);
      riffTimers = [];
      riffBtn.textContent = '▶ Mainkan riff Azunyan';
      return;
    }
    riffBtn.textContent = '⏹ Berhenti';
    nowPlaying.textContent = 'Riff Azunyan — pentatonik E minor 🐾';
    RIFF.forEach((midi, i) => {
      riffTimers.push(setTimeout(() => {
        audio.pluck(midiToFreq(midi), { velocity: 0.9 });
        spawnPaw(board, board.clientWidth * (0.15 + 0.7 * (i / RIFF.length)), 30 + (i % 6) * 34);
        if (i === RIFF.length - 1) {
          riffTimers = [];
          riffBtn.textContent = '▶ Mainkan riff Azunyan';
        }
      }, i * 230));
    });
  });
}
