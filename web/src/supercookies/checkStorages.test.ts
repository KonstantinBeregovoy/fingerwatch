import { describe, expect, it, vi } from 'vitest';
import { checkStorages, clearStorages } from './checkStorages';
import type { IdStorage, StoredId } from './idStorage';

function fakeStorage(
  label: string,
  stored: StoredId | null,
  overrides: Partial<IdStorage> = {},
) {
  return {
    id: label,
    label,
    read: vi.fn(async () => stored),
    save: vi.fn(async () => {}),
    clear: vi.fn(async () => {}),
    ...overrides,
  };
}

const returned = (value: string): StoredId => ({ value, isReturned: true });
const fresh = (value: string): StoredId => ({ value, isReturned: false });
const fail = () => Promise.reject(new Error('blocked'));

async function getStored(storages: readonly IdStorage[]) {
  return (await checkStorages(storages)).map(({ stored }) => stored);
}

describe('checkStorages', () => {
  it('saves one new ID everywhere on the first visit', async () => {
    const a = fakeStorage('a', null);
    const b = fakeStorage('b', null);

    const [first, second] = await getStored([a, b]);

    expect(first).toEqual(fresh(first?.value ?? ''));
    expect(first?.value).toMatch(/^[0-9a-f-]{36}$/);
    expect(second).toEqual(first);
    expect(b.save).toHaveBeenCalledExactlyOnceWith(first?.value);
  });

  it('takes the ID of the server if there is no other', async () => {
    const server = fakeStorage('etag', fresh('server'), { save: undefined });

    expect(await getStored([fakeStorage('a', null), server])).toEqual([
      fresh('server'),
      fresh('server'),
    ]);
  });

  it('puts the ID that survived back into the empty places', async () => {
    const empty = fakeStorage('a', null);
    const kept = fakeStorage('b', returned('old'));

    expect(
      await getStored([fakeStorage('etag', fresh('new')), empty, kept]),
    ).toEqual([fresh('new'), fresh('old'), returned('old')]);
    expect(empty.save).toHaveBeenCalledExactlyOnceWith('old');
    expect(kept.save).not.toHaveBeenCalled();
  });

  it('goes on when a place is blocked', async () => {
    expect(
      await getStored([
        fakeStorage('a', null, { read: fail }),
        fakeStorage('b', null, { save: fail }),
        fakeStorage('c', returned('old')),
      ]),
    ).toEqual([null, null, returned('old')]);
  });
});

describe('clearStorages', () => {
  it('clears every place and names those that failed', async () => {
    const a = fakeStorage('a', null, { clear: fail });
    const b = fakeStorage('b', null);

    expect(await clearStorages([a, b])).toEqual(['a']);
    expect(b.clear).toHaveBeenCalledOnce();
  });
});
