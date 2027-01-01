// Volume master dan mute: logika murni penyaringan nilai tersimpan.

export const VOLUME_AWAL = 85;

/** Volume persen yang aman: finite, dijepit 0 sampai 100, dibulatkan. */
export function clampVolume(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return VOLUME_AWAL;
  return Math.min(100, Math.max(0, Math.round(number)));
}

/** Saring pengaturan volume dari localStorage yang mungkin rusak. */
export function normalizeVolume(saved) {
  return {
    volume: clampVolume(saved?.volume),
    muted: saved?.muted === true,
  };
}

/** Gain master dari pengaturan: mute selalu nol, selain itu volume persen. */
export function masterGain({ volume, muted }) {
  return muted ? 0 : clampVolume(volume) / 100;
}
