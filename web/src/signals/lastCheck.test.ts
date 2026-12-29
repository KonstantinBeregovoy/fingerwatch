import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadLastCheck, saveLastCheck } from './lastCheck';
import { UNAVAILABLE } from './signal';

const RESULTS = [
  { id: 'canvas', label: 'Canvas', value: 'pixels', hash: 'a1' },
  { id: 'fonts', label: 'Fonts', value: UNAVAILABLE, hash: 'b2' },
];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('lastCheck', () => {
  it('saves no values, only the hashes and loads them', () => {
    const items = stubStorage();
    expect(loadLastCheck()).toBeUndefined();
    expect(saveLastCheck(RESULTS)).toBe(true);
    expect([...items.values()]).toEqual([
      '{"canvas":"a1","fonts":"unavailable"}',
    ]);
    expect(loadLastCheck()).toEqual({ canvas: 'a1', fonts: UNAVAILABLE });
  });

  it('ignores broken data', () => {
    const items = stubStorage();
    saveLastCheck(RESULTS);
    const [key] = items.keys();
    for (const broken of ['{', '[]', 'null', '{"canvas":1}']) {
      items.set(key, broken);
      expect(loadLastCheck()).toBeUndefined();
    }
  });

  it('works without the storage', () => {
    vi.stubGlobal('sessionStorage', undefined);
    expect(loadLastCheck()).toBeUndefined();
    expect(saveLastCheck(RESULTS)).toBe(false);
  });
});

function stubStorage(): Map<string, string> {
  const items = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  });
  return items;
}
