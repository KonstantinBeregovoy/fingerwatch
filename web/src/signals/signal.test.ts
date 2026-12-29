import { describe, expect, it } from 'vitest';
import { hashValue } from '../lib/hash';
import { createSignal, UNAVAILABLE } from './signal';

describe('createSignal', () => {
  it('returns the value with its hash', async () => {
    const signal = createSignal('test', 'Test', () => ({ a: 1 }));
    expect(await signal()).toEqual({
      id: 'test',
      label: 'Test',
      value: { a: 1 },
      hash: await hashValue({ a: 1 }),
    });
  });

  it('waits for an async value', async () => {
    const signal = createSignal('test', 'Test', () => Promise.resolve('ready'));
    expect((await signal()).value).toBe('ready');
  });

  it.each([
    [
      'throws',
      () => {
        throw new Error('blocked');
      },
    ],
    ['rejects', () => Promise.reject(new Error('Timed out'))],
    ['returns a value that cannot be hashed', () => new Map()],
  ])('is unavailable when reading %s', async (_, readValue) => {
    expect(await createSignal('test', 'Test', readValue)()).toEqual({
      id: 'test',
      label: 'Test',
      value: UNAVAILABLE,
      hash: await hashValue(UNAVAILABLE),
    });
  });
});
