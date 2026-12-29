import type { LastCheck } from './lastCheck';
import { UNAVAILABLE } from './signal';
import type { SignalResult } from './signal';

export type SignalChange = 'same' | 'changed' | 'appeared' | 'unavailable';

/** What happened to a signal since the last check. */
export function getSignalChange(
  { id, value, hash }: SignalResult,
  lastCheck: LastCheck,
): SignalChange {
  if (value === UNAVAILABLE) {
    return 'unavailable';
  }
  const lastHash = lastCheck[id];
  if (lastHash === undefined || lastHash === UNAVAILABLE) {
    return 'appeared';
  }
  return lastHash === hash ? 'same' : 'changed';
}

/** IDs of the signals by what happened to them. */
export type SignalGroups = Readonly<Record<SignalChange, readonly string[]>>;

/** On the first check every signal with a value has just appeared. */
export function groupSignals(
  results: readonly SignalResult[],
  lastCheck: LastCheck = {},
): SignalGroups {
  const getIds = (change: SignalChange) =>
    results
      .filter((result) => getSignalChange(result, lastCheck) === change)
      .map(({ id }) => id);
  return {
    same: getIds('same'),
    changed: getIds('changed'),
    appeared: getIds('appeared'),
    unavailable: getIds('unavailable'),
  };
}
