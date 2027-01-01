import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeArticulation, articulationPlan } from '../js/articulation.js';

describe('articulation', () => {
  it('normalizes unknown values to normal', () => {
    assert.equal(normalizeArticulation('palm-mute'), 'palm-mute');
    assert.equal(normalizeArticulation('harmonic'), 'harmonic');
    assert.equal(normalizeArticulation('slide'), 'slide');
    assert.equal(normalizeArticulation('bend'), 'normal');
    assert.equal(normalizeArticulation(undefined), 'normal');
  });

  it('palm mute is shorter and darker, harmonic is a softer octave', () => {
    const normal = articulationPlan('normal');
    const palmMute = articulationPlan('palm-mute');
    const harmonic = articulationPlan('harmonic');
    assert.ok(palmMute.decayScale < normal.decayScale);
    assert.ok(palmMute.toneScale < normal.toneScale);
    assert.equal(harmonic.freqScale, 2);
    assert.ok(harmonic.velocityScale < normal.velocityScale);
  });

  it('slide starts below the target and normal stays neutral', () => {
    const slide = articulationPlan('slide');
    assert.ok(slide.slideFrom < 1);
    assert.ok(slide.slideTime > 0);
    assert.deepEqual(articulationPlan('normal'), {
      freqScale: 1,
      decayScale: 1,
      toneScale: 1,
      velocityScale: 1,
      slideFrom: 1,
      slideTime: 0,
    });
  });
});
