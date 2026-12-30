// Titik masuk Azunyan Paw Studio: navigasi tab + inisialisasi semua modul.
import { initGuitar } from './guitar.js';
import { initChords } from './chords.js';
import { initFretboard } from './fretboard.js';
import { initMetronome } from './metronome.js';
import { initTuner } from './tuner.js';
import { initSequencer } from './sequencer.js';
import { initPractice } from './practice.js';
import { initLessons } from './lessons.js';
import { audio } from './audio.js';

const tabs = [...document.querySelectorAll('[role="tab"][data-tab]')];
const panels = new Map(tabs.map((tab) => [tab.dataset.tab, document.querySelector(`#panel-${tab.dataset.tab}`)]));

function activate(name, { focus = false } = {}) {
  tabs.forEach((tab) => {
    const selected = tab.dataset.tab === name;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected && focus) tab.focus();
  });
  panels.forEach((panel, key) => { panel.hidden = key !== name; });
  history.replaceState(null, '', `#${name}`);
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => activate(tab.dataset.tab));
  tab.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const next = tabs[(i + delta + tabs.length) % tabs.length];
    activate(next.dataset.tab, { focus: true });
  });
});

// AudioContext hanya boleh dibuat setelah gestur pengguna.
document.addEventListener('pointerdown', () => {
  try { audio.ensure(); } catch { /* browser tanpa WebAudio */ }
}, { once: true });

initGuitar(panels.get('gitar'));
initChords(panels.get('chord'));
initFretboard(panels.get('fretboard'));
initMetronome(panels.get('metronome'));
initTuner(panels.get('tuner'));
initSequencer(panels.get('sequencer'));
initPractice(panels.get('latihan'));
initLessons(panels.get('pelajaran'));

const initial = location.hash.replace('#', '');
activate(panels.has(initial) ? initial : 'gitar');
