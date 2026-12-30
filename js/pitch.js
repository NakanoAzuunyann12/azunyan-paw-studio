// Deteksi pitch murni (autocorrelation) — tanpa DOM, bisa diuji di Node.

/**
 * Perkirakan frekuensi dasar dari buffer sampel mono.
 * Mengembalikan frekuensi Hz, atau -1 bila sinyal terlalu lemah/tidak jelas.
 */
export function autoCorrelate(buffer, sampleRate) {
  const SIZE = buffer.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.01) return -1;

  // Potong ujung yang nyaris senyap supaya korelasi lebih stabil.
  const threshold = 0.2;
  let r1 = 0;
  let r2 = SIZE - 1;
  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buffer[i]) < threshold) { r1 = i; break; }
  }
  for (let i = 1; i < SIZE / 2; i++) {
    if (Math.abs(buffer[SIZE - i]) < threshold) { r2 = SIZE - i; break; }
  }
  const buf = buffer.slice(r1, r2);
  const n = buf.length;
  if (n < 64) return -1;

  const correlations = new Array(n).fill(0);
  for (let lag = 0; lag < n; lag++) {
    let sum = 0;
    for (let i = 0; i < n - lag; i++) sum += buf[i] * buf[i + lag];
    correlations[lag] = sum;
  }

  // Lewati puncak pertama di lag 0, cari puncak berikutnya yang tertinggi.
  let d = 0;
  while (d < n - 1 && correlations[d] > correlations[d + 1]) d++;
  let maxValue = -1;
  let maxLag = -1;
  for (let i = d; i < n; i++) {
    if (correlations[i] > maxValue) {
      maxValue = correlations[i];
      maxLag = i;
    }
  }
  if (maxLag <= 0) return -1;

  // Interpolasi parabolik untuk ketelitian sub-sampel.
  let shift = 0;
  if (maxLag > 0 && maxLag < n - 1) {
    const [a, b, c] = [correlations[maxLag - 1], correlations[maxLag], correlations[maxLag + 1]];
    const denom = a - 2 * b + c;
    if (denom !== 0) shift = 0.5 * (a - c) / denom;
  }
  return sampleRate / (maxLag + shift);
}
