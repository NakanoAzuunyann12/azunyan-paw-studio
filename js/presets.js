// Preset bunyi: parameter efek sebagai data murni yang bisa diuji.

export const PRESETS = [
  {
    id: 'akustik-hangat',
    name: 'Akustik Hangat',
    drive: 0,
    chorus: 0.08,
    delayMs: 0,
    delayMix: 0,
    reverbMix: 0.18,
    toneHz: 5200,
  },
  {
    id: 'mustang-clean',
    name: 'Mustang Clean',
    drive: 0.06,
    chorus: 0.04,
    delayMs: 0,
    delayMix: 0,
    reverbMix: 0.1,
    toneHz: 6800,
  },
  {
    id: 'crunch-paw',
    name: 'Crunch Paw',
    drive: 0.45,
    chorus: 0,
    delayMs: 0,
    delayMix: 0,
    reverbMix: 0.06,
    toneHz: 5600,
  },
  {
    id: 'lofi-kamar',
    name: 'Lo-fi Kamar',
    drive: 0.12,
    chorus: 0.22,
    delayMs: 280,
    delayMix: 0.16,
    reverbMix: 0.24,
    toneHz: 3400,
  },
];

export const PRESET_AWAL = 'akustik-hangat';

/** Preset yang aman dari pilihan tersimpan; tidak dikenal jatuh ke awal. */
export function normalizePreset(id) {
  return PRESETS.some((preset) => preset.id === id) ? id : PRESET_AWAL;
}

/** Parameter preset berdasarkan id, selalu ada hasilnya. */
export function presetById(id) {
  return PRESETS.find((preset) => preset.id === normalizePreset(id));
}
