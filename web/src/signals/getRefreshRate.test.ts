import { describe, expect, it } from 'vitest';
import { getRefreshRate } from './getRefreshRate';

function getTimes(rate: number, count = 40): number[] {
  return Array.from({ length: count }, (_, index) => (index * 1000) / rate);
}

describe('getRefreshRate', () => {
  it.each([30, 60, 75, 120, 144, 165, 240])('measures %i Hz', (rate) => {
    expect(getRefreshRate(getTimes(rate))).toBe(rate);
  });

  it.each([60, 120, 144, 240])(
    'measures %i Hz when the times are rounded to 1 ms',
    (rate) => {
      expect(getRefreshRate(getTimes(rate).map(Math.floor))).toBe(rate);
    },
  );

  it('rounds to a common rate', () => {
    expect(getRefreshRate(getTimes(59.94))).toBe(60);
  });

  it('keeps a rate that is far from common ones', () => {
    expect(getRefreshRate(getTimes(40))).toBe(40);
  });

  it('ignores skipped frames', () => {
    const times = getTimes(120).filter((_, index) => index % 9 !== 4);
    expect(getRefreshRate(times)).toBe(120);
  });

  it.each([19, 20, 25])('ignores %i skipped frames of 39', (skipped) => {
    const times = [0];
    for (let index = 0; index < 39; index += 1) {
      times.push(times[index] + (index < skipped ? 2 : 1) * (1000 / 120));
    }
    expect(getRefreshRate(times)).toBe(120);
  });

  it.each([
    ['there are no gaps', [5]],
    ['the times are the same', [100, 100, 100, 100, 200]],
  ])('fails when %s', (_, times) => {
    expect(() => getRefreshRate(times)).toThrow();
  });
});
