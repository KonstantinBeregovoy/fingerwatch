import { hashValue } from '../lib/hash';
import { getNickname } from '../lib/nickname';
import type { Signal, SignalResult } from './signal';

export interface Fingerprint {
  results: SignalResult[];
  /** Hash of the signal hashes, except the ones that are only shown. */
  hash: string;
  nickname: string;
}

/**
 * Shown, but not in the nickname. A covered window, a power saving mode and
 * another monitor change the refresh rate on the same device.
 */
const ONLY_SHOWN: ReadonlySet<string> = new Set(['refresh-rate']);

export function isInNickname(id: string): boolean {
  return !ONLY_SHOWN.has(id);
}

/**
 * Runs the signals one by one. Each starts in its own task, so the page can
 * paint in between and slow drawing does not eat into the audio timeout.
 */
export async function collectSignals(
  signals: readonly Signal[],
): Promise<Fingerprint> {
  const results: SignalResult[] = [];
  for (const signal of signals) {
    await new Promise((resolve) => setTimeout(resolve));
    results.push(await signal());
  }
  const hash = await hashValue(
    results
      .filter(({ id }) => isInNickname(id))
      .map(({ id, hash }) => [id, hash]),
  );
  return { results, hash, nickname: getNickname(hash) };
}
