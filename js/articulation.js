// Artikulasi bunyi gitar: parameter murni untuk petikan dan strum.
// Volume preset/master tidak diubah di sini; audio.js menerapkan rencana ini
// pada frekuensi, decay, tone, velocity, dan playbackRate petikan.

export const ARTICULATIONS = ['normal', 'palm-mute', 'harmonic', 'slide'];

const PLANS = {
  normal: { freqScale: 1, decayScale: 1, toneScale: 1, velocityScale: 1, slideFrom: 1, slideTime: 0 },
  'palm-mute': { freqScale: 1, decayScale: 0.18, toneScale: 0.35, velocityScale: 0.8, slideFrom: 1, slideTime: 0 },
  harmonic: { freqScale: 2, decayScale: 0.7, toneScale: 1.4, velocityScale: 0.45, slideFrom: 1, slideTime: 0 },
  slide: { freqScale: 1, decayScale: 1, toneScale: 1, velocityScale: 0.95, slideFrom: Math.pow(2, -2 / 12), slideTime: 0.18 },
};

let current = 'normal';

export function normalizeArticulation(value) {
  return ARTICULATIONS.includes(value) ? value : 'normal';
}

export function articulationPlan(value) {
  return { ...PLANS[normalizeArticulation(value)] };
}

export function getArticulation() {
  return current;
}

export function initArticulation(root) {
  const select = root.querySelector('#artikulasi-bunyi');
  if (!select) return;
  select.value = current;
  select.addEventListener('change', () => {
    current = normalizeArticulation(select.value);
    select.value = current;
  });
}
