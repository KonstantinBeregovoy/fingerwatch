import { describe, expect, it } from 'vitest';
import { formatValue } from './formatValue';

describe('formatValue', () => {
  it('shows simple values as they are', () => {
    expect(formatValue(101.456)).toBe('101.456');
    expect(formatValue('unavailable')).toBe('unavailable');
  });

  it('lists the fields of an object', () => {
    expect(formatValue({ language: 'en-US', cores: 10 })).toBe(
      'language: en-US, cores: 10',
    );
  });

  it('replaces lists, pixels and nested objects with their size', () => {
    expect(
      formatValue({
        extensions: ['a', 'b'],
        pixels: new Uint8Array(16),
        limits: { a: 1, b: 2, c: 3 },
      }),
    ).toBe('extensions: 2 items, pixels: 16 bytes, limits: 3 values');
  });
});
