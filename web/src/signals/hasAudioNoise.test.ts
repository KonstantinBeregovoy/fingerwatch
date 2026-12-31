import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasAudioNoise } from './hasAudioNoise';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('hasAudioNoise', () => {
  it('finds nothing when the samples come back as they were saved', async () => {
    stubAudio({ onRead: 1, onRender: 1 });
    expect(await hasAudioNoise()).toBe(false);
  });

  it('finds a browser that changes the samples when they are read', async () => {
    stubAudio({ onRead: 0.9995, onRender: 1 });
    expect(await hasAudioNoise()).toBe(true);
  });

  it('finds changed samples even if the browser cannot render a sound', async () => {
    stubAudio({ onRead: 0.9995, onRender: 1, canRender: false });
    expect(await hasAudioNoise()).toBe(true);
  });

  it('finds an extension that changes only a rendered sound', async () => {
    stubAudio({ onRead: 1, onRender: 0.9999 });
    expect(await hasAudioNoise()).toBe(true);
  });
});

/** Brave multiplies the samples by the same number on every read. */
function stubAudio({
  onRead,
  onRender,
  canRender = true,
}: {
  onRead: number;
  onRender: number;
  canRender?: boolean;
}) {
  class TestBuffer {
    private readonly samples: Float32Array;

    constructor({ length }: { length: number }) {
      this.samples = new Float32Array(length);
    }

    getChannelData() {
      this.samples.forEach((sample, index) => {
        this.samples[index] = sample * onRead;
      });
      return this.samples;
    }
  }
  vi.stubGlobal('AudioBuffer', TestBuffer);
  vi.stubGlobal(
    'OfflineAudioContext',
    class {
      private readonly offset = { value: 1 };

      constructor(
        _channels: number,
        private readonly length: number,
      ) {}

      createConstantSource() {
        return { offset: this.offset, connect() {}, start() {} };
      }

      startRendering() {
        if (!canRender) {
          return Promise.reject(new Error('Cannot render'));
        }
        const buffer = new TestBuffer({ length: this.length });
        buffer.getChannelData().fill(this.offset.value * onRender);
        return Promise.resolve(buffer);
      }
    },
  );
}
