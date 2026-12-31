import { expect, it } from 'vitest';
import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { getOverview } from './getOverview';
import type { BehaviorState } from './getOverview';
import type { CheckResults } from './runChecks';

const NETWORK: NetworkInfo = {
  ip: '192.0.2.1',
  country: 'DE',
  asn: null,
  httpProtocol: null,
  tlsVersion: null,
  tlsCipher: null,
  headers: [],
};

const RESULTS: CheckResults = {
  browser: { results: [], hash: '', nickname: 'Swift Otter' },
  network: NETWORK,
  supercookies: [
    { id: 'a', label: 'A', stored: { value: 'x', isReturned: true } },
    { id: 'b', label: 'B', stored: null },
  ],
};

const getResults = (results: CheckResults, behavior: BehaviorState) =>
  getOverview(results, behavior).map(({ result }) => result);

it('says one line about every check', () => {
  expect(getOverview(RESULTS, { own: 0.984, others: 0.5 })).toEqual([
    { check: 'Browser', result: 'Swift Otter' },
    { check: 'Network', result: '192.0.2.1, country DE' },
    { check: 'Supercookies', result: 'Remembered you: 1 of 2 storages' },
    { check: 'Behavior', result: '98% similar to your earlier try' },
  ]);
});

it('shows the checks that could not finish', () => {
  const failed = { browser: null, network: null, supercookies: null };
  expect(new Set(getResults(failed, 'failed'))).toEqual(
    new Set(['Could not finish']),
  );
});

it('does not call the Tor network a country', () => {
  const network = { ...NETWORK, country: 'T1' };
  expect(getResults({ ...RESULTS, network }, null)[1]).toBe(
    '192.0.2.1, Tor network',
  );
});

it('does without the details that the server does not know', () => {
  const network = { ...NETWORK, ip: null, country: null };
  expect(getResults({ ...RESULTS, network }, null)[1]).toBe(
    'IP address unknown',
  );
});

it.each([
  [null, 'Waits for your test below'],
  [{ own: null, others: 0.5 }, 'Saved, no earlier try to compare with'],
])('describes the behavior %o', (behavior, text) => {
  expect(getResults(RESULTS, behavior)[3]).toBe(text);
});
