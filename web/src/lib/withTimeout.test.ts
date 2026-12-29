import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { withTimeout } from './withTimeout';

describe('withTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('passes the result through and clears the timer', async () => {
    expect(await withTimeout(Promise.resolve('done'), 100)).toBe('done');
    await vi.advanceTimersByTimeAsync(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('passes the error through', async () => {
    const error = new Error('failed');
    await expect(withTimeout(Promise.reject(error), 100)).rejects.toBe(error);
  });

  it('rejects when the promise never settles', async () => {
    const result = expect(
      withTimeout(new Promise(() => {}), 100),
    ).rejects.toThrow('Timed out after 100 ms');
    await vi.advanceTimersByTimeAsync(100);
    await result;
  });
});
