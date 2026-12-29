import { afterEach, describe, expect, it, vi } from 'vitest';
import { openFrame } from './openFrame';

const append = vi.fn();
const remove = vi.fn();

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('openFrame', () => {
  it('keeps the frame until it is closed', () => {
    const realm = { Function };
    stubFrame(() => realm);
    const frame = openFrame();
    expect(frame?.realm).toBe(realm);
    expect(append).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();
    frame?.close();
    expect(remove).toHaveBeenCalledOnce();
  });

  it('removes a frame without a window', () => {
    stubFrame(() => null);
    expect(openFrame()).toBeUndefined();
    expect(remove).toHaveBeenCalledOnce();
  });

  it('removes a frame whose window throws', () => {
    stubFrame(() => {
      throw new Error('blocked');
    });
    expect(openFrame()).toBeUndefined();
    expect(append).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
  });

  it('removes a frame whose functions throw', () => {
    stubFrame(() => ({
      get Function() {
        throw new Error('blocked');
      },
    }));
    expect(openFrame()).toBeUndefined();
    expect(remove).toHaveBeenCalledOnce();
  });

  it('returns nothing when a frame cannot be created', () => {
    vi.stubGlobal('document', {
      createElement: () => {
        throw new Error('blocked');
      },
    });
    expect(openFrame()).toBeUndefined();
  });
});

function stubFrame(getWindow: () => unknown) {
  const element = {
    remove,
    get contentWindow() {
      return getWindow();
    },
  };
  vi.stubGlobal('document', {
    createElement: () => element,
    body: { append },
  });
}
