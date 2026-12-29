import type { IdStorage } from './idStorage';

const DATABASE = 'trace-lab';
const STORE = 'ids';
const KEY = 'visitor';

export const indexedDbId: IdStorage = {
  id: 'indexed-db',
  label: 'IndexedDB',
  async read() {
    const value = await withStore('readonly', (store): IDBRequest<unknown> =>
      store.get(KEY),
    );
    return typeof value === 'string' ? { value, isReturned: true } : null;
  },
  async save(id) {
    await withStore('readwrite', (store) => store.put(id, KEY));
  },
  async clear() {
    await settle(indexedDB.deleteDatabase(DATABASE));
  },
};

async function withStore<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const opening = indexedDB.open(DATABASE);
  opening.onupgradeneeded = () => {
    opening.result.createObjectStore(STORE);
  };
  const database = await settle(opening);
  try {
    const transaction = database.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    // The data is saved only when the whole transaction is complete.
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
    });
    return request.result;
  } finally {
    // An open connection would block `clear`.
    database.close();
  }
}

function settle<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
