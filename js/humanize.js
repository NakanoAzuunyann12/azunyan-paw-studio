// Humanisasi strum: variasi timing dan velocity per senar yang halus.

/**
 * Rencana strum per senar. Senar pertama tepat waktu, senar berikutnya
 * menyebar dengan jeda yang sedikit berubah-ubah, dan velocity tiap senar
 * naik turun tipis. rng bisa diganti supaya test-nya deterministik.
 */
export function strumPlan(count, { spreadMs = 42, velocity = 0.8, rng = Math.random } = {}) {
  const plan = [];
  let atMs = 0;
  for (let i = 0; i < count; i++) {
    if (i > 0) atMs += spreadMs * (0.82 + rng() * 0.36);
    const velocityScale = 0.92 + rng() * 0.16;
    plan.push({
      atMs,
      velocity: Math.min(1, Math.max(0.05, velocity * velocityScale)),
    });
  }
  return plan;
}
