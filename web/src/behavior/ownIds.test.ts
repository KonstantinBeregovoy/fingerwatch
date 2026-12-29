import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { addOwnId, loadOwnIds, removeOwnIds, subscribeOwnIds } from './ownIds';

const KEY = 'trace-lab-behavior';

let items: Map<string, string>;

beforeEach(() => {
  items = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
    removeItem: (key: string) => items.delete(key),
  });
});

afterEach(() => {
  removeOwnIds(loadOwnIds());
  vi.unstubAllGlobals();
});

it('keeps the IDs that another tab has saved', () => {
  addOwnId('a');
  items.set(KEY, JSON.stringify(['a', 'b']));
  addOwnId('c');
  expect(loadOwnIds()).toEqual(['a', 'b', 'c']);

  removeOwnIds(['a', 'c']);
  expect(items.get(KEY)).toBe('["b"]');
});

it('leaves nothing after the last ID', () => {
  addOwnId('a');
  removeOwnIds(['a']);
  expect(items.size).toBe(0);
});

it('ignores a broken value', () => {
  items.set(KEY, '{"a":');
  expect(loadOwnIds()).toEqual([]);
});

it('works while the page is open when the storage is blocked', () => {
  vi.stubGlobal('localStorage', undefined);
  addOwnId('a');
  expect(loadOwnIds()).toEqual(['a']);
});

it('tells about every change until unsubscribed', () => {
  const listener = vi.fn();
  const unsubscribe = subscribeOwnIds(listener);
  addOwnId('a');
  removeOwnIds(['a']);
  unsubscribe();
  addOwnId('b');
  expect(listener).toHaveBeenCalledTimes(2);
});
