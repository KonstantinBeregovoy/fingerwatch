import { describe, expect, it } from 'vitest';
import { hasCanvasNoise } from './hasCanvasNoise';

const picture = new Uint8ClampedArray([254, 107, 53, 255, 16, 32, 58, 255]);
const expected = new Uint8ClampedArray([46, 196, 182, 255, 95, 15, 128, 255]);

describe('hasCanvasNoise', () => {
  it('finds nothing in the pixels as they were drawn', () => {
    expect(hasCanvasNoise(picture, expected.slice(), expected)).toBe(false);
  });

  it('finds a transparent pixel in the picture', () => {
    const noisy = picture.slice();
    noisy[7] = 254;
    expect(hasCanvasNoise(noisy, expected, expected)).toBe(true);
  });

  it('finds another color in the test canvas', () => {
    const noisy = expected.slice();
    noisy[4] = 94;
    expect(hasCanvasNoise(picture, noisy, expected)).toBe(true);
  });
});
