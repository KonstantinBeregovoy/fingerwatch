import { hashValue } from '../lib/hash';
import { getNickname } from '../lib/nickname';
import type { Signal, SignalResult } from './signal';

export interface Fingerprint {
  results: SignalResult[];
  /** Hash of all signal hashes. */
  hash: string;
  nickname: string;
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
  const hash = await hashValue(results.map(({ id, hash }) => [id, hash]));
  return { results, hash, nickname: getNickname(hash) };
}
