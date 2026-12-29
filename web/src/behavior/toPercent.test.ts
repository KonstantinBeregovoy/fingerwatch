import { expect, it } from 'vitest';
import { toPercent } from './toPercent';

it.each([
  [1, 100],
  [0.876, 88],
  [0, 0],
  [-0.5, 0],
])('turns %d into %d%%', (similarity, percent) => {
  expect(toPercent(similarity)).toBe(percent);
});
