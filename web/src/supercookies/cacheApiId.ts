import type { IdStorage } from './idStorage';

const CACHE = 'trace-lab';

/** A key, not a real address: nothing is loaded from it. */
const KEY = '/trace-lab-id';

/** The Cache API. Sites keep files there to work offline. */
export const cacheApiId: IdStorage = {
  id: 'cache-api',
  label: 'Cache API',
  async read() {
    // Unlike `caches.open`, it does not create an empty cache.
    const response = await caches.match(KEY, { cacheName: CACHE });
    const value = await response?.text();
    return value ? { value, isReturned: true } : null;
  },
  async save(id) {
    const cache = await caches.open(CACHE);
    await cache.put(KEY, new Response(id));
  },
  async clear() {
    await caches.delete(CACHE);
  },
};
