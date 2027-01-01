// Berbagi pattern sequencer lewat URL dan galeri preset.
// Modul murni: tanpa DOM, jadi encode/decode dan preset bisa diuji langsung.

export const SHARE_PARAM = 'seq';

const SLOT_NAMES = ['A', 'B', 'C', 'D'];
const ROWS = 8;
const STEPS = 16;
const LENGTHS = [8, 12, 16];
const EMPTY_LINE = '.'.repeat(STEPS);

function clampInt(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

function cleanLength(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 16;
  return LENGTHS.reduce((best, length) =>
    Math.abs(length - number) < Math.abs(best - number) ? length : best, 16);
}

function cleanPattern(value) {
  const raw = Array.isArray(value) ? value.join('/') : typeof value === 'string' ? value : '';
  const lines = raw.split(/[/\n]/).slice(0, ROWS).map((line) =>
    line.replace(/[^xX]/g, '.').replace(/X/g, 'x').padEnd(STEPS, '.').slice(0, STEPS));
  while (lines.length < ROWS) lines.push(EMPTY_LINE);
  return lines.join('/');
}

function cleanChain(value) {
  const raw = Array.isArray(value) ? value.join('') : typeof value === 'string' ? value : '';
  const chain = raw.toUpperCase().replace(/[^A-D]/g, '').slice(0, 16);
  return chain || 'A';
}

// Nilai rusak dijepit ke rentang yang didukung; state tanpa slot ditolak.
export function sanitizeSequencerState(input) {
  if (!input || typeof input !== 'object' || !input.slots || typeof input.slots !== 'object') {
    return null;
  }
  const slots = {};
  for (const name of SLOT_NAMES) slots[name] = cleanPattern(input.slots[name]);
  const activeSlot = SLOT_NAMES.includes(String(input.activeSlot || '').toUpperCase())
    ? String(input.activeSlot).toUpperCase()
    : 'A';
  return {
    slots,
    activeSlot,
    chain: cleanChain(input.chain),
    bpm: clampInt(input.bpm, 50, 220, 112),
    swing: clampInt(input.swing, 0, 60, 0),
    patternLength: cleanLength(input.patternLength),
  };
}

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code) {
  const padded = code.replace(/-/g, '+').replace(/_/g, '/')
    .padEnd(Math.ceil(code.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeSequencerState(state) {
  const clean = sanitizeSequencerState(state);
  if (!clean) return '';
  return toBase64Url(JSON.stringify({ v: 1, ...clean }));
}

// Kode rusak, versi asing, atau payload tanpa slot menghasilkan null.
export function decodeSequencerState(code) {
  if (typeof code !== 'string' || !code || code.length > 20000) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(code)) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(code));
    if (!parsed || parsed.v !== 1) return null;
    return sanitizeSequencerState(parsed);
  } catch {
    return null;
  }
}

export function sequencerStateFromSearch(search) {
  try {
    return decodeSequencerState(new URLSearchParams(search || '').get(SHARE_PARAM));
  } catch {
    return null;
  }
}

export function buildSequencerShareUrl(href, state) {
  const code = encodeSequencerState(state);
  if (!code) return '';
  const url = new URL(href);
  url.searchParams.set(SHARE_PARAM, code);
  url.hash = 'sequencer';
  return url.toString();
}

function rotatePattern(pattern, steps) {
  return pattern.split('/').map((line) =>
    line.slice(steps) + line.slice(0, steps)).join('/');
}

function mergePatterns(first, second) {
  const a = first.split('/');
  const b = second.split('/');
  return a.map((line, row) => [...line].map((cell, step) =>
    cell === 'x' || b[row][step] === 'x' ? 'x' : '.').join('')).join('/');
}

function galleryPreset(id, name, bpm, swing, patternLength, chain, lines) {
  const base = cleanPattern(lines.join('/'));
  return {
    id,
    name,
    state: sanitizeSequencerState({
      slots: {
        A: base,
        B: rotatePattern(base, 4),
        C: mergePatterns(base, rotatePattern(base, 8)),
        D: rotatePattern(base, 12),
      },
      activeSlot: 'A',
      chain,
      bpm,
      swing,
      patternLength,
    }),
  };
}

// Galeri enam preset: tiap preset membawa slot A-D, rantai, bpm, swing, panjang.
export const SEQUENCER_PRESETS = [
  galleryPreset('rainy-window', 'Rainy Window', 82, 18, 16, 'AABA', [
    '....x.......x...',
    '..x.......x.....',
    'x.......x.......',
    '......x.........',
    '....x.......x...',
    '..x.......x.....',
    'x.......x.......',
    '....x.......x...',
  ]),
  galleryPreset('sakura-steps', 'Sakura Steps', 104, 8, 16, 'ABCD', [
    'x...x...x...x...',
    '..x...x...x...x.',
    '....x.......x...',
    '.x....x..x......',
    'x.......x.......',
    '......x.......x.',
    '..x.......x.....',
    'x...x.......x...',
  ]),
  galleryPreset('night-drive', 'Night Drive', 118, 0, 16, 'ABAC', [
    'x.x...x.x.x...x.',
    '....x.......x...',
    '..x...x...x...x.',
    'x.......x.......',
    '......x...x.....',
    'x...x.......x...',
    '....x...x.......',
    'x.......x...x...',
  ]),
  galleryPreset('paw-parade', 'Paw Parade', 126, 12, 12, 'ABAB', [
    'x..x..x.x..x....',
    '..x...x...x.....',
    'x.....x.x.......',
    '.x..x.....x..x..',
    '....x.......x...',
    'x.......x.......',
    '..x..x......x...',
    'x...x...x.......',
  ]),
  galleryPreset('starlight-strum', 'Starlight Strum', 92, 24, 16, 'ACBA', [
    'x.......x.......',
    '....x.......x...',
    '..x.......x.....',
    '......x.......x.',
    'x.......x.......',
    '....x.......x...',
    '..x.......x.....',
    '......x.......x.',
  ]),
  galleryPreset('morning-practice', 'Morning Practice', 96, 6, 8, 'AB', [
    'x...x...........',
    '..x...x.........',
    '....x...........',
    '.x......x.......',
    'x.......x.......',
    '......x.........',
    '..x.......x.....',
    'x...x...........',
  ]),
];
