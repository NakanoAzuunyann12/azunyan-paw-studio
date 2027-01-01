// Titik masuk Azunyan Paw Studio: navigasi tab + inisialisasi semua modul.
import { initGuitar } from './guitar.js';
import { initArticulation } from './articulation.js';

import { initFollowMe } from './follow-me.js';
import { initChords } from './chords.js';
import { initFretboard } from './fretboard.js';
import { initMetronome } from './metronome.js';
import { initTuner } from './tuner.js';
import { initSequencer } from './sequencer.js';
import { initDrum } from './drum.js'; import { initChordTrack } from './chord-track.js';
import { initPractice } from './practice.js';
import { initPracticeInsights } from './practice-insights.js';
import { initLessons } from './lessons.js';
import { initLessonGuide } from './lesson-guide.js';
import { initEarTraining } from './ear-training.js';
import { initFingeringQuiz } from './fingering-quiz.js';
import { initBackingTrack } from './backing-track.js';
import { audio } from './audio.js';
import { PRESETS } from './presets.js';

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

// Volume master dan mute global di hero, berlaku untuk semua bunyi studio.
const volumeInput = document.querySelector('#volume-master');
const volumeValue = document.querySelector('#volume-value');
const muteButton = document.querySelector('#volume-mute');

function showVolume() {
  volumeInput.value = String(audio.volume);
  volumeValue.textContent = audio.volume + '%';
  muteButton.setAttribute('aria-pressed', String(audio.muted));
  muteButton.textContent = audio.muted ? 'Bunyikan' : 'Mute';
}

volumeInput.addEventListener('input', () => {
  audio.setVolume(Number(volumeInput.value), false);
  showVolume();
});

muteButton.addEventListener('click', () => {
  audio.setVolume(audio.volume, !audio.muted);
  showVolume();
});

showVolume();

// Preset bunyi global di hero, nempel ke gitar dan sequencer yang sama.
const presetSelect = document.querySelector('#preset-bunyi');
for (const preset of PRESETS) {
  const option = document.createElement('option');
  option.value = preset.id;
  option.textContent = preset.name;
  presetSelect.append(option);
}
presetSelect.value = audio.preset;
presetSelect.addEventListener('change', () => {
  audio.setPreset(presetSelect.value);
  presetSelect.value = audio.preset;
});

initGuitar(panels.get('gitar'));
initArticulation(panels.get('gitar'));
initFollowMe(panels.get('gitar'), audio);
initChords(panels.get('chord'));
initFretboard(panels.get('fretboard'));
initMetronome(panels.get('metronome'));
initTuner(panels.get('tuner'));
initSequencer(panels.get('sequencer'), initDrum(panels.get('sequencer')), initChordTrack(panels.get('sequencer')));
initPractice(panels.get('latihan'));
initPracticeInsights(panels.get('latihan'));
initLessons(panels.get('pelajaran'));
  initLessonGuide(panels.get('pelajaran'));
initEarTraining(panels.get('telinga'), audio);
initFingeringQuiz(panels.get('chord'), audio);
initBackingTrack(panels.get('chord'), audio);
const initial = location.hash.replace('#', '');

activate(panels.has(initial) ? initial : 'gitar');
