// Tuner: nada referensi senar + mikrofon (autocorrelation) bila diizinkan.
import { TUNING, midiToFreq, noteName, nearestNote, centsBetween } from './music-theory.js';
import { autoCorrelate } from './pitch.js';
import { audio } from './audio.js';

export function tuningVerdict(cents) {
  if (Math.abs(cents) <= 5) return { label: 'Pas! 🎯', state: 'in-tune' };
  if (cents < -25) return { label: 'Terlalu rendah — kencangkan sedikit', state: 'flat' };
  if (cents < 0) return { label: 'Sedikit rendah', state: 'flat' };
  if (cents > 25) return { label: 'Terlalu tinggi — kendurkan sedikit', state: 'sharp' };
  return { label: 'Sedikit tinggi', state: 'sharp' };
}

export function initTuner(root) {
  const stringBox = root.querySelector('#tuner-strings');
  const micBtn = root.querySelector('#tuner-mic');
  const status = root.querySelector('#tuner-status');
  const noteDisplay = root.querySelector('#tuner-note');
  const freqDisplay = root.querySelector('#tuner-freq');
  const centsDisplay = root.querySelector('#tuner-cents');
  const needle = root.querySelector('#tuner-needle');
  const verdict = root.querySelector('#tuner-verdict');

  stringBox.innerHTML = [...TUNING].reverse().map((s) => `
    <button type="button" class="tuner-string" data-midi="${s.midi}"
      aria-label="Dengarkan nada referensi senar ${s.string}, ${noteName(s.midi)}">
      <strong>${s.name}</strong><small>Senar ${s.string} · ${noteName(s.midi)} · ${midiToFreq(s.midi).toFixed(1)} Hz</small>
    </button>`).join('');
  stringBox.addEventListener('click', (event) => {
    const btn = event.target.closest('.tuner-string');
    if (!btn) return;
    const midi = Number(btn.dataset.midi);
    audio.tone(midiToFreq(midi));
    audio.pluck(midiToFreq(midi), { velocity: 0.5 });
    status.textContent = `Nada referensi ${noteName(midi)} sedang bunyi. Samakan senarmu ya 🐾`;
  });

  let stream = null;
  let analyser = null;
  let rafId = null;

  function showPitch(freq) {
    const nearest = nearestNote(freq);
    // Senar terdekat untuk konteks.
    const nearestString = TUNING.reduce((best, s) =>
      Math.abs(centsBetween(freq, midiToFreq(s.midi))) < Math.abs(centsBetween(freq, midiToFreq(best.midi))) ? s : best);
    noteDisplay.textContent = nearest.name;
    freqDisplay.textContent = `${freq.toFixed(1)} Hz`;
    centsDisplay.textContent = `${nearest.cents > 0 ? '+' : ''}${nearest.cents} cents · senar terdekat: ${nearestString.string} (${noteName(nearestString.midi)})`;
    const clamped = Math.max(-50, Math.min(50, nearest.cents));
    needle.style.left = `${50 + clamped}%`;
    const v = tuningVerdict(nearest.cents);
    verdict.textContent = v.label;
    verdict.dataset.state = v.state;
  }

  function listen() {
    const buffer = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buffer);
    const freq = autoCorrelate(buffer, audio.ensure().sampleRate);
    if (freq > 50 && freq < 1200) showPitch(freq);
    rafId = requestAnimationFrame(listen);
  }

  async function startMic() {
    if (!navigator.mediaDevices?.getUserMedia) {
      status.textContent = 'Browser ini tidak mendukung akses mikrofon. Pakai nada referensi di atas saja ya 🎸';
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch {
      status.textContent = 'Izin mikrofon ditolak — tidak apa-apa! Kamu tetap bisa menyetem pakai nada referensi senar di atas 🐾';
      return;
    }
    const ctx = audio.ensure();
    const source = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 4096;
    source.connect(analyser);
    micBtn.textContent = '⏹ Matikan mikrofon';
    micBtn.setAttribute('aria-pressed', 'true');
    status.textContent = 'Mikrofon aktif. Petik satu senar, biar kucek nadanya… 🎤';
    listen();
  }

  function stopMic() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    analyser = null;
    micBtn.textContent = '🎤 Gunakan mikrofon';
    micBtn.setAttribute('aria-pressed', 'false');
    status.textContent = 'Mikrofon mati. Nada referensi tetap bisa dipakai kapan pun.';
  }

  micBtn.addEventListener('click', () => (stream ? stopMic() : startMic()));
}
