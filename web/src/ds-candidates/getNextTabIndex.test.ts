import { describe, expect, it } from 'vitest';
import { getNextTabIndex } from './getNextTabIndex';

describe('getNextTabIndex', () => {
  it('moves to the neighbouring tab with the arrow keys', () => {
    expect(getNextTabIndex('ArrowRight', 0, 3)).toBe(1);
    expect(getNextTabIndex('ArrowLeft', 2, 3)).toBe(1);
  });

  it('wraps around at both ends', () => {
    expect(getNextTabIndex('ArrowRight', 2, 3)).toBe(0);
    expect(getNextTabIndex('ArrowLeft', 0, 3)).toBe(2);
  });

  it('jumps to the first and last tab with Home and End', () => {
    expect(getNextTabIndex('Home', 1, 3)).toBe(0);
    expect(getNextTabIndex('End', 1, 3)).toBe(2);
  });

  it('stays on the only tab', () => {
    for (const key of ['ArrowRight', 'ArrowLeft', 'Home', 'End']) {
      expect(getNextTabIndex(key, 0, 1)).toBe(0);
    }
  });

  it('ignores other keys', () => {
    for (const key of ['Tab', 'Enter', ' ', 'ArrowDown', 'a']) {
      expect(getNextTabIndex(key, 0, 3)).toBeNull();
    }
  });
});
