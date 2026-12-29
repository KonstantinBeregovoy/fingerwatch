import { withTimeout } from '../lib/withTimeout';
import type { IdStorage, StoredId } from './idStorage';

const TIMEOUT_MS = 10_000;

export interface StorageResult {
  id: string;
  label: string;
  /** `null`: the page could not use the place. */
  stored: StoredId | null;
}

/**
 * Reads the ID from every place, then puts it into the empty ones. This is how
 * a supercookie comes back after a part of the data was deleted.
 */
export async function checkStorages(
  storages: readonly IdStorage[],
): Promise<StorageResult[]> {
  const found = await Promise.allSettled(
    storages.map(({ read }) => withTimeout(read(), TIMEOUT_MS)),
  );
  const ids = found.flatMap((outcome) =>
    outcome.status === 'fulfilled' && outcome.value ? [outcome.value] : [],
  );
  const known = ids.find(({ isReturned }) => isReturned) ?? ids.at(0);
  const value = known?.value ?? crypto.randomUUID();

  return Promise.all(
    storages.map(async ({ id, label, save }, index) => {
      const outcome = found[index];
      if (outcome.status === 'rejected') {
        return { id, label, stored: null };
      }
      if (outcome.value || !save) {
        return { id, label, stored: outcome.value };
      }
      const isSaved = await withTimeout(save(value), TIMEOUT_MS).then(
        () => true,
        () => false,
      );
      return {
        id,
        label,
        stored: isSaved ? { value, isReturned: false } : null,
      };
    }),
  );
}

/** Clears every place and returns the names of those that failed. */
export async function clearStorages(
  storages: readonly IdStorage[],
): Promise<string[]> {
  const outcomes = await Promise.allSettled(
    storages.map(({ clear }) => withTimeout(clear(), TIMEOUT_MS)),
  );
  return storages
    .filter((_, index) => outcomes[index].status === 'rejected')
    .map(({ label }) => label);
}
