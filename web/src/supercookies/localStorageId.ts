import type { IdStorage } from './idStorage';

const KEY = 'trace-lab-id';

// Async, so that a browser that blocks localStorage causes a rejection.
export const localStorageId: IdStorage = {
  id: 'local-storage',
  label: 'localStorage',
  async read() {
    const value = localStorage.getItem(KEY);
    return value ? { value, isReturned: true } : null;
  },
  async save(id) {
    localStorage.setItem(KEY, id);
  },
  async clear() {
    localStorage.removeItem(KEY);
  },
};
