import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cacheApiId } from './cacheApiId';

/** Only what the module uses. A real cache copies the answers too. */
function createCaches() {
  const saved = new Map<string, Map<string, Response>>();
  return {
    match: async (key: string, { cacheName }: { cacheName: string }) =>
      saved.get(cacheName)?.get(key)?.clone(),
    open: async (name: string) => {
      const cache = saved.get(name) ?? new Map<string, Response>();
      saved.set(name, cache);
      return {
        put: async (key: string, response: Response) => {
          cache.set(key, response);
        },
      };
    },
    delete: async (name: string) => saved.delete(name),
  };
}

beforeEach(() => {
  vi.stubGlobal('caches', createCaches());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('is empty at first', async () => {
  expect(await cacheApiId.read()).toBeNull();
});

it('returns the saved ID every time', async () => {
  await cacheApiId.save?.('abc');

  const stored = { value: 'abc', isReturned: true };
  expect(await cacheApiId.read()).toEqual(stored);
  expect(await cacheApiId.read()).toEqual(stored);
});

it('forgets the ID after clearing', async () => {
  await cacheApiId.save?.('abc');
  await cacheApiId.clear();

  expect(await cacheApiId.read()).toBeNull();
});

it('fails if the browser has no Cache API', async () => {
  vi.stubGlobal('caches', undefined);

  await expect(cacheApiId.read()).rejects.toThrow(TypeError);
});
