import type { StorageResult } from './checkStorages';

/** For example "2 of 4 storages". */
export function getSummary(results: readonly StorageResult[]): string {
  const returned = results.filter(({ stored }) => stored?.isReturned);
  return `${returned.length} of ${results.length} storages`;
}
