import { describe, expect, it } from 'vitest';
import { sumSamples } from './sumSamples';

describe('sumSamples', () => {
  it('adds up absolute values of samples 3200–4199 only', () => {
    const samples = new Float32Array(5000).fill(1);
    samples.fill(0, 3200, 4200);
    samples[3200] = 0.5;
    samples[4199] = -0.25;
    expect(sumSamples(samples)).toBe(0.75);
  });

  it('rounds to 3 decimals', () => {
    const samples = new Float32Array(5000);
    samples[3300] = 0.12345;
    expect(sumSamples(samples)).toBe(0.123);
  });
});
