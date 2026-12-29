import { hashValue } from '../lib/hash';

export interface SignalResult {
  id: string;
  label: string;
  /** Raw data, shortened only when shown. */
  value: unknown;
  /** SHA-256 of `value`. */
  hash: string;
}

export type Signal = () => Promise<SignalResult>;

/** Shown and hashed when the browser does not give a value. */
export const UNAVAILABLE = 'unavailable';

/**
 * Makes a signal from a function that reads its value. If reading fails or
 * times out, the value is "unavailable", so the other signals still work.
 */
export function createSignal(
  id: string,
  label: string,
  readValue: () => unknown,
): Signal {
  return async () => {
    try {
      const value = await readValue();
      return { id, label, value, hash: await hashValue(value) };
    } catch {
      return {
        id,
        label,
        value: UNAVAILABLE,
        hash: await hashValue(UNAVAILABLE),
      };
    }
  };
}
