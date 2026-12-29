import { describe, expect, it } from 'vitest';
import { getScreenSize } from './getScreenSize';

describe('getScreenSize', () => {
  it('puts the long side first', () => {
    expect(getScreenSize(1512, 982)).toBe('1512 × 982');
  });

  it('gives the same size when the device is turned', () => {
    expect(getScreenSize(390, 844)).toBe(getScreenSize(844, 390));
  });
});
