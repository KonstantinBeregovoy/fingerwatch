const KEY = 'trace-lab-behavior';

/** Works until the page is closed if the browser blocks the storage. */
let inMemory: string[] = [];

const listeners = new Set<() => void>();

/**
 * IDs of the records that this browser has sent, to compare and delete them.
 * Read again each time: the site may be open in several tabs.
 */
export function loadOwnIds(): string[] {
  return [...new Set([...readStorage(), ...inMemory])];
}

export function hasOwnIds(): boolean {
  return loadOwnIds().length > 0;
}

/** Two tabs of the page use the IDs. Returns a function that unsubscribes. */
export function subscribeOwnIds(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function addOwnId(id: string) {
  save([...loadOwnIds(), id]);
}

export function removeOwnIds(ids: readonly string[]) {
  save(loadOwnIds().filter((id) => !ids.includes(id)));
}

function save(ids: string[]) {
  inMemory = ids;
  try {
    if (ids.length > 0) {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } else {
      localStorage.removeItem(KEY);
    }
  } catch {
    // The storage is blocked.
  }
  listeners.forEach((listener) => listener());
}

function readStorage(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(ids)
      ? ids.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}
