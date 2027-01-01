// Backing track: progresi chord berputar, tiap chord satu birama 4 ketukan.
import { PROGRESSIONS, getChord, chordFrequencies } from './chord-library.js';

/** Jepit tempo ke rentang yang didukung backing track. */
export function clampBpm(value) {
  const bpm = Number(value);
  if (!Number.isFinite(bpm)) return 96;
  return Math.min(200, Math.max(40, Math.round(bpm)));
}

/**
 * Rencana satu putaran progresi: 8 event per chord.
 * Ketukan 1 dan 3 bass, ketukan 2 strum turun, ketukan 4 strum naik,
 * dan klik tiap ketukan dengan aksen pada ketukan pertama.
 */
export function backingPlan(chords, bpm) {
  const beatSeconds = 60 / clampBpm(bpm);
  const pattern = [
    { beat: 1, type: 'click' },
    { beat: 1, type: 'bass' },
    { beat: 2, type: 'click' },
    { beat: 2, type: 'strum-down' },
    { beat: 3, type: 'click' },
    { beat: 3, type: 'bass' },
    { beat: 4, type: 'click' },
    { beat: 4, type: 'strum-up' },
  ];
  return chords.flatMap((chord, bar) => pattern.map(({ beat, type }) => ({
    chord,
    bar,
    beat,
    type,
    accent: type === 'click' && beat === 1,
    at: (bar * 4 + beat - 1) * beatSeconds,
    duration: beatSeconds,
  })));
}

export function eventDelaySeconds(plan, index) {
  if (!plan.length) return 0;
  const current = plan[index % plan.length];
  const next = plan[(index + 1) % plan.length];
  const total = plan.at(-1).at + plan.at(-1).duration;
  if (index % plan.length === plan.length - 1) return total - current.at;
  return Math.max(0, next.at - current.at);
}

export function initBackingTrack(panel, audio) {
  if (!panel) return;
  const select = panel.querySelector('#backing-progression');
  const bpmInput = panel.querySelector('#backing-bpm');
  const toggle = panel.querySelector('#backing-toggle');
  const status = panel.querySelector('#backing-status');
  if (!select || !bpmInput || !toggle || !status) return;

  for (const progression of PROGRESSIONS) {
    const option = document.createElement('option');
    option.value = progression.id;
    option.textContent = `${progression.name} (${progression.chords.join(' \u2013 ')})`;
    select.append(option);
  }

  let timer = null;
  let plan = [];
  let index = 0;

  const currentProgression = () =>
    PROGRESSIONS.find((progression) => progression.id === select.value) ?? PROGRESSIONS[0];

  function stop() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    toggle.setAttribute('aria-pressed', 'false');
    toggle.textContent = 'Mulai backing track';
    status.textContent = 'Backing track berhenti';
  }

  function playEvent(event) {
    const chord = getChord(event.chord);
    if (!chord) return;
    const frequencies = chordFrequencies(chord);
    if (event.type === 'click') {
      audio.click({ accent: event.accent });
    } else if (event.type === 'bass') {
      if (frequencies.length) audio.pluck(frequencies[0]);
    } else {
      audio.strum(frequencies, { direction: event.type === 'strum-down' ? 'down' : 'up' });
    }
    status.textContent = `Backing track: ${event.chord} \u00b7 ketukan ${event.beat} \u00b7 ${clampBpm(bpmInput.value)} BPM`;
  }

  function step() {
    if (timer === null || !plan.length) return;
    const event = plan[index % plan.length];
    const delay = eventDelaySeconds(plan, index);
    index += 1;
    playEvent(event);
    timer = setTimeout(step, delay * 1000);
  }

  function start() {
    const progression = currentProgression();
    if (!progression || !progression.chords.length) return;
    bpmInput.value = String(clampBpm(bpmInput.value));
    plan = backingPlan(progression.chords, bpmInput.value);
    index = 0;
    if (timer !== null) clearTimeout(timer);
    toggle.setAttribute('aria-pressed', 'true');
    toggle.textContent = 'Berhenti';
    timer = setTimeout(step, 0);
  }

  toggle.addEventListener('click', () => {
    if (timer === null) {
      audio.ensure();
      start();
    } else {
      stop();
    }
  });

  select.addEventListener('change', () => {
    const progression = currentProgression();
    if (progression) bpmInput.value = String(clampBpm(progression.bpm));
    if (timer !== null) start();
  });

  bpmInput.addEventListener('change', () => {
    bpmInput.value = String(clampBpm(bpmInput.value));
    if (timer !== null) start();
  });
}
