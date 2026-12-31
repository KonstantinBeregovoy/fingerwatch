import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasAudioNoise } from './hasAudioNoise';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('hasAudioNoise', () => {
  it('finds nothing when the samples come back as they were saved', () => {
    stubAudioBuffer(1);
    expect(hasAudioNoise()).toBe(false);
  });

  it('finds a browser that changes the samples when they are read', () => {
    stubAudioBuffer(0.9995);
    expect(hasAudioNoise()).toBe(true);
  });
});

/** Like Brave, multiplies the samples by the same number on every read. */
function stubAudioBuffer(factor: number) {
  vi.stubGlobal(
    'AudioBuffer',
    class {
      private readonly samples: Float32Array;

      constructor({ length }: AudioBufferOptions) {
        this.samples = new Float32Array(length);
      }

      getChannelData() {
        this.samples.forEach((sample, index) => {
          this.samples[index] = sample * factor;
        });
        return this.samples;
      }
    },
  );
}
