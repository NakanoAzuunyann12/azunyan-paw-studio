import { test } from 'node:test';
import assert from 'node:assert/strict';
import { autoCorrelate } from '../js/pitch.js';
import { tuningVerdict } from '../js/tuner.js';

function sineBuffer(freq, sampleRate = 44100, size = 4096, amplitude = 0.6) {
  const buffer = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    buffer[i] = amplitude * Math.sin((2 * Math.PI * freq * i) / sampleRate);
  }
  return buffer;
}

test('autocorrelation mengenali nada senar gitar', () => {
  for (const freq of [82.41, 110, 146.83, 196, 246.94, 329.63, 440]) {
    const detected = autoCorrelate(sineBuffer(freq), 44100);
    assert.ok(Math.abs(detected - freq) / freq < 0.01, `${freq} Hz terdeteksi ${detected}`);
  }
});

test('sinyal senyap menghasilkan -1', () => {
  assert.equal(autoCorrelate(new Float32Array(4096), 44100), -1);
});

test('verdict tuner berdasarkan cents', () => {
  assert.equal(tuningVerdict(0).state, 'in-tune');
  assert.equal(tuningVerdict(-40).state, 'flat');
  assert.equal(tuningVerdict(40).state, 'sharp');
});
