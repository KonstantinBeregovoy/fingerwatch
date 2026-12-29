import { UNAVAILABLE } from './signal';
import type { SignalResult } from './signal';

const KEY = 'trace-lab-last-check';

/** Hash of each signal by its ID, or "unavailable". */
export type LastCheck = Readonly<Record<string, string>>;

/** The last check in this tab of the browser, if there was one. */
export function loadLastCheck(): LastCheck | undefined {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    return isLastCheck(saved) ? saved : undefined;
  } catch {
    return undefined;
  }
}

/** Only the hashes are saved. Returns false if the browser blocks it. */
export function saveLastCheck(results: readonly SignalResult[]): boolean {
  try {
    const hashes = Object.fromEntries(
      results.map(({ id, value, hash }) => [
        id,
        value === UNAVAILABLE ? UNAVAILABLE : hash,
      ]),
    );
    sessionStorage.setItem(KEY, JSON.stringify(hashes));
    return true;
  } catch {
    return false;
  }
}

function isLastCheck(value: unknown): value is LastCheck {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((hash) => typeof hash === 'string')
  );
}
