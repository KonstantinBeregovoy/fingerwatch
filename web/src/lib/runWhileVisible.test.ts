import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runWhileVisible } from './runWhileVisible';

class FakeDocument extends EventTarget {
  visibilityState: DocumentVisibilityState = 'visible';

  set(state: DocumentVisibilityState) {
    this.visibilityState = state;
    this.dispatchEvent(new Event('visibilitychange'));
  }
}

let page: FakeDocument;

beforeEach(() => {
  page = new FakeDocument();
  vi.stubGlobal('document', page);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('runWhileVisible', () => {
  it('runs at once on a visible page', async () => {
    expect(await runWhileVisible(() => Promise.resolve(1))).toBe(1);
  });

  it('waits until a hidden page is visible', async () => {
    page.set('hidden');
    const run = vi.fn(() => Promise.resolve(1));
    const result = runWhileVisible(run);
    await Promise.resolve();
    expect(run).not.toHaveBeenCalled();
    page.set('visible');
    expect(await result).toBe(1);
  });

  it('starts again when the visitor left the page', async () => {
    const run = vi
      .fn<() => Promise<number>>()
      .mockImplementationOnce(() => {
        page.set('hidden');
        return Promise.reject(new Error('Timed out'));
      })
      .mockResolvedValueOnce(2);
    const result = runWhileVisible(run);
    await new Promise((resolve) => setTimeout(resolve));
    expect(run).toHaveBeenCalledTimes(1);
    page.set('visible');
    expect(await result).toBe(2);
  });

  it('fails when the page was visible all the time', async () => {
    await expect(
      runWhileVisible(() => Promise.reject(new Error('Timed out'))),
    ).rejects.toThrow('Timed out');
  });
});
