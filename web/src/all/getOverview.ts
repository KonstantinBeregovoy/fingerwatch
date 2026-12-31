import type { BehaviorResult } from '../../../worker/src/behavior/behaviorApi';
import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { toPercent } from '../behavior/toPercent';
import { getSummary } from '../supercookies/getSummary';
import type { CheckResults } from './runChecks';

/** `null`: the visitor has not done the test. */
export type BehaviorState = BehaviorResult | 'failed' | null;

export interface OverviewRow {
  check: string;
  result: string;
}

const FAILED = 'Could not finish';

/** One line about every check. */
export function getOverview(
  { browser, network, supercookies }: CheckResults,
  behavior: BehaviorState,
): OverviewRow[] {
  return [
    { check: 'Browser', result: browser?.nickname ?? FAILED },
    { check: 'Network', result: network ? describeNetwork(network) : FAILED },
    {
      check: 'Supercookies',
      result: supercookies
        ? `Remembered you: ${getSummary(supercookies)}`
        : FAILED,
    },
    { check: 'Behavior', result: describeBehavior(behavior) },
  ];
}

function describeNetwork({ ip, country }: NetworkInfo): string {
  const address = ip ?? 'IP address unknown';
  if (country === 'T1') {
    return `${address}, Tor network`;
  }
  return country ? `${address}, country ${country}` : address;
}

function describeBehavior(behavior: BehaviorState): string {
  if (behavior === null) {
    return 'Waits for your test below';
  }
  if (behavior === 'failed') {
    return FAILED;
  }
  return behavior.own === null
    ? 'Saved, no earlier try to compare with'
    : `${toPercent(behavior.own)}% similar to your earlier try`;
}
