// Chord library UI: filter, diagram SVG, strum, progresi berurutan.
import {
  CHORD_ROOTS, CHORD_TYPES, PROGRESSIONS, filterChords, getChord,
  chordFrequencies, chordBaseFret,
} from './chord-library.js';
import { audio } from './audio.js';

export function chordDiagramSvg(chord) {
  const base = chordBaseFret(chord);
  const showBase = base > 1;
  const top = showBase ? base : 1;
  const rows = 5;
  const w = 96; const h = 118;
  const x0 = 14; const y0 = 22;
  const dx = (w - x0 * 2) / 5;
  const dy = (h - y0 - 8) / rows;
  let svg = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Diagram chord ${chord.name}">`;
  if (showBase) svg += `<text x="2" y="${y0 + dy * 0.8}" class="diagram-base">${top}fr</text>`;
  for (let r = 0; r <= rows; r++) {
    const y = y0 + r * dy;
    const nut = r === 0 && !showBase;
    svg += `<line x1="${x0}" y1="${y}" x2="${w - x0}" y2="${y}" class="diagram-fret${nut ? ' nut' : ''}"/>`;
  }
  for (let s = 0; s < 6; s++) {
    const x = x0 + s * dx;
    svg += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 + rows * dy}" class="diagram-string"/>`;
    const fret = chord.frets[s];
    if (fret === -1) {
      svg += `<text x="${x}" y="14" text-anchor="middle" class="diagram-mark">×</text>`;
    } else if (fret === 0) {
      svg += `<circle cx="${x}" cy="10" r="3.4" class="diagram-open"/>`;
    } else {
      const row = fret - top;
      if (row >= 0 && row < rows) {
        svg += `<circle cx="${x}" cy="${y0 + (row + 0.5) * dy}" r="5.2" class="diagram-dot"/>`;
      }
    }
  }
  return `${svg}</svg>`;
}

export function initChords(root) {
  const grid = root.querySelector('#chord-grid');
  const rootSelect = root.querySelector('#chord-root-filter');
  const typeSelect = root.querySelector('#chord-type-filter');
  const search = root.querySelector('#chord-search');
  const count = root.querySelector('#chord-count');

  rootSelect.innerHTML = '<option value="all">Semua root</option>' +
    CHORD_ROOTS.map((r) => `<option>${r}</option>`).join('');
  typeSelect.innerHTML = '<option value="all">Semua tipe</option>' +
    CHORD_TYPES.map((t) => `<option>${t}</option>`).join('');

  function render() {
    const chords = filterChords({ root: rootSelect.value, type: typeSelect.value, query: search.value });
    count.textContent = `${chords.length} chord`;
    grid.innerHTML = chords.map((chord) => `
      <article class="chord-card" data-chord="${chord.name}">
        <h3>${chord.name}</h3>
        <p class="chord-type">${chord.type}</p>
        ${chordDiagramSvg(chord)}
        <div class="chord-actions">
          <button type="button" data-strum="down" aria-label="Strum turun ${chord.name}">↓ Strum</button>
          <button type="button" data-strum="up" aria-label="Strum naik ${chord.name}">↑</button>
        </div>
      </article>`).join('') || '<p class="empty">Tidak ada chord yang cocok. Coba filter lain ya 🐾</p>';
  }
  [rootSelect, typeSelect].forEach((el) => el.addEventListener('change', render));
  search.addEventListener('input', render);
  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-strum]');
    if (!btn) return;
    const chord = getChord(btn.closest('[data-chord]').dataset.chord);
    if (chord) audio.strum(chordFrequencies(chord), { direction: btn.dataset.strum });
  });
  render();

  // Progresi populer
  const progSelect = root.querySelector('#progression-select');
  const progDisplay = root.querySelector('#progression-display');
  const progBpm = root.querySelector('#progression-bpm');
  const progBtn = root.querySelector('#progression-play');
  progSelect.innerHTML = PROGRESSIONS.map((p) =>
    `<option value="${p.id}">${p.name} — ${p.chords.join(' · ')}</option>`).join('');

  let timers = [];
  function currentProgression() {
    return PROGRESSIONS.find((p) => p.id === progSelect.value) ?? PROGRESSIONS[0];
  }
  function renderProgression(activeIdx = -1) {
    const prog = currentProgression();
    progDisplay.innerHTML = prog.chords.map((name, i) =>
      `<span class="prog-chord${i === activeIdx ? ' active' : ''}">${name}</span>`).join('<span class="prog-arrow">→</span>');
  }
  function stopProgression() {
    timers.forEach(clearTimeout);
    timers = [];
    progBtn.textContent = '▶ Mainkan progresi';
    renderProgression();
  }
  progSelect.addEventListener('change', () => {
    stopProgression();
    progBpm.value = currentProgression().bpm;
    renderProgression();
  });
  progBtn.addEventListener('click', () => {
    if (timers.length) { stopProgression(); return; }
    const prog = currentProgression();
    const bpm = Math.min(200, Math.max(40, Number(progBpm.value) || prog.bpm));
    const barMs = (60 / bpm) * 2 * 1000; // 2 ketukan per chord
    progBtn.textContent = '⏹ Berhenti';
    const total = prog.chords.length * 2; // dua putaran
    for (let i = 0; i < total; i++) {
      const name = prog.chords[i % prog.chords.length];
      timers.push(setTimeout(() => {
        const chord = getChord(name);
        if (chord) {
          audio.strum(chordFrequencies(chord), { direction: 'down' });
          setTimeout(() => audio.strum(chordFrequencies(chord), { direction: 'up', velocity: 0.55 }), barMs / 2);
        }
        renderProgression(i % prog.chords.length);
        if (i === total - 1) timers.push(setTimeout(stopProgression, barMs));
      }, i * barMs));
    }
  });
  progBpm.value = PROGRESSIONS[0].bpm;
  renderProgression();
}
