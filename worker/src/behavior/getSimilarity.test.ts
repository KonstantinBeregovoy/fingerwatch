import { expect, it } from 'vitest';
import { getSimilarity } from './getSimilarity';

it.each([
  ['the same', [1, 2, -3], [1, 2, -3], 1],
  ['the same direction', [1, 2, -3], [2, 4, -6], 1],
  ['unrelated', [1, 1], [1, -1], 0],
  ['nothing in common', [1, 0], [0, 5], 0],
  ['opposite', [1, -2], [-1, 2], -1],
  ['partly similar', [3, 4], [4, 3], 0.96],
  ['one with a missing part', [1, 2, 0], [1, 2, 9], 1],
])('compares vectors: %s', (_, a, b, expected) => {
  expect(getSimilarity(a, b)).toBeCloseTo(expected);
});
