import { isInNickname } from './collectSignals';
import { UNAVAILABLE } from './signal';
import type { SignalResult } from './signal';

export type Tracking = 'trackable' | 'protected' | 'unavailable' | 'notCounted';

/** Whether a site can try to track the visitor by this signal. */
export function getTracking(
  { id, value }: SignalResult,
  protectedIds: ReadonlySet<string>,
): Tracking {
  if (!isInNickname(id)) {
    return 'notCounted';
  }
  if (value === UNAVAILABLE) {
    return 'unavailable';
  }
  return protectedIds.has(id) ? 'protected' : 'trackable';
}

/** IDs of the signals by whether they can be used for tracking. */
export type TrackingGroups = Readonly<Record<Tracking, readonly string[]>>;

export function groupByTracking(
  results: readonly SignalResult[],
  protectedIds: ReadonlySet<string>,
): TrackingGroups {
  const getIds = (tracking: Tracking) =>
    results
      .filter((result) => getTracking(result, protectedIds) === tracking)
      .map(({ id }) => id);
  return {
    trackable: getIds('trackable'),
    protected: getIds('protected'),
    unavailable: getIds('unavailable'),
    notCounted: getIds('notCounted'),
  };
}
