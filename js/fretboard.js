// Fretboard explorer: root + skala di 15 fret, klik nada untuk bunyi.
import {
  TUNING, ROOT_NAMES, SCALES, fretMidi, midiToFreq, noteName,
  isInScale, isRootNote, scaleDegree,
} from './music-theory.js';
import { audio } from './audio.js';

const FRETS = 15;
const INLAYS = new Set([3, 5, 7, 9, 12, 15]);

export function initFretboard(root) {
  const rootSelect = root.querySelector('#fb-root');
  const scaleSelect = root.querySelector('#fb-scale');
  const labelSelect = root.querySelector('#fb-label');
  const board = root.querySelector('#fretboard');
  const info = root.querySelector('#fb-info');

  rootSelect.innerHTML = ROOT_NAMES.map((r) =>
    `<option${r === 'A' ? ' selected' : ''}>${r}</option>`).join('');
  scaleSelect.innerHTML = Object.entries(SCALES).map(([key, scale]) =>
    `<option value="${key}"${key === 'minorPentatonic' ? ' selected' : ''}>${scale.label}</option>`).join('');

  function render() {
    const rootNote = rootSelect.value;
    const scaleKey = scaleSelect.value;
    const labelMode = labelSelect.value;
    info.textContent = `${rootNote} ${SCALES[scaleKey].label} — nada root berwarna merah Mustang. Klik nada mana pun untuk mendengarnya.`;

    let html = '<div class="fb-row fb-head"><span class="fb-string-name"></span>';
    for (let fret = 0; fret <= FRETS; fret++) {
      html += `<span class="fb-fret-num${INLAYS.has(fret) ? ' inlay' : ''}">${fret === 0 ? '○' : fret}</span>`;
    }
    html += '</div>';

    // Senar 1 di atas.
    for (let s = TUNING.length - 1; s >= 0; s--) {
      html += `<div class="fb-row"><span class="fb-string-name">${TUNING[s].name}</span>`;
      for (let fret = 0; fret <= FRETS; fret++) {
        const midi = fretMidi(s, fret);
        const inScale = isInScale(midi, rootNote, scaleKey);
        const isRoot = isRootNote(midi, rootNote);
        if (!inScale) {
          html += `<span class="fb-cell${fret === 0 ? ' open' : ''}"><span class="fb-line"></span></span>`;
        } else {
          const label = labelMode === 'degree'
            ? scaleDegree(midi, rootNote, scaleKey)
            : noteName(midi).replace(/\d+$/, '');
          html += `<span class="fb-cell${fret === 0 ? ' open' : ''}"><span class="fb-line"></span>` +
            `<button type="button" class="fb-note${isRoot ? ' root' : ''}" data-midi="${midi}" ` +
            `aria-label="Nada ${noteName(midi)}, senar ${TUNING[s].string} fret ${fret}">${label}</button></span>`;
        }
      }
      html += '</div>';
    }
    board.innerHTML = html;
  }

  board.addEventListener('click', (event) => {
    const btn = event.target.closest('.fb-note');
    if (!btn) return;
    const midi = Number(btn.dataset.midi);
    audio.pluck(midiToFreq(midi), { velocity: 0.9 });
    btn.classList.remove('plucked');
    void btn.offsetWidth;
    btn.classList.add('plucked');
    info.textContent = `${noteName(midi)} — ${midiToFreq(midi).toFixed(1)} Hz`;
  });
  [rootSelect, scaleSelect, labelSelect].forEach((el) => el.addEventListener('change', render));
  render();
}
