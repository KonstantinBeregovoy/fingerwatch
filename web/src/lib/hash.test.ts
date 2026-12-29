import { describe, expect, it } from 'vitest';
import { hashValue, stableStringify } from './hash';

describe('stableStringify', () => {
  it('does not depend on the order of keys, at any depth', () => {
    expect(stableStringify({ b: 1, a: { d: 2, c: 3 } })).toBe(
      stableStringify({ a: { c: 3, d: 2 }, b: 1 }),
    );
    expect(stableStringify({ b: 1, a: [true, null] })).toBe(
      '{"a":[true,null],"b":1}',
    );
  });

  it('depends on the order of array items', () => {
    expect(stableStringify([1, 2])).not.toBe(stableStringify([2, 1]));
  });

  it('keeps apart values that JSON merges', () => {
    const values = [
      null,
      undefined,
      NaN,
      Infinity,
      -Infinity,
      'NaN',
      'null',
      1,
      '1',
      1n,
      [],
      {},
      [undefined],
      [null],
      { a: undefined },
    ];
    expect(new Set(values.map(stableStringify)).size).toBe(values.length);
  });

  it('serializes typed arrays as lists', () => {
    expect(stableStringify(new Uint8ClampedArray([0, 128, 255]))).toBe(
      '[0,128,255]',
    );
    expect(stableStringify(new Float32Array([0.5, NaN]))).toBe('[0.5,NaN]');
  });

  it('escapes strings, so content cannot imitate structure', () => {
    expect(stableStringify(['a","b'])).not.toBe(stableStringify(['a', 'b']));
  });

  it('rejects values without a stable text form', () => {
    for (const value of [() => 1, Symbol('a'), new Map(), new Date(0)]) {
      expect(() => stableStringify(value)).toThrow(TypeError);
    }
  });
});

describe('hashValue', () => {
  it('returns SHA-256 of the serialized value in hex', async () => {
    // printf '"abc"' | shasum -a 256
    expect(await hashValue('abc')).toBe(
      '6cc43f858fbb763301637b5af970e2a46b46f461f27e5a0f41e009c59b827b25',
    );
  });

  it('is equal for equal data and differs after a small change', async () => {
    const hash = await hashValue({ a: 1, b: [1, 2] });
    expect(await hashValue({ b: [1, 2], a: 1 })).toBe(hash);
    expect(await hashValue({ a: 1, b: [1, 3] })).not.toBe(hash);
  });
});
