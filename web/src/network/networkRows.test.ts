import { describe, expect, it } from 'vitest';
import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { getChangedNames } from './networkRows';

const INFO: NetworkInfo = {
  ip: '192.0.2.1',
  country: 'NL',
  asn: 64496,
  httpProtocol: 'HTTP/2',
  tlsVersion: 'TLSv1.3',
  tlsCipher: 'AEAD-AES128-GCM-SHA256',
  headers: [
    ['accept-language', 'en'],
    ['dnt', '1'],
  ],
};

describe('getChangedNames', () => {
  it('finds nothing in the same answer', () => {
    expect(getChangedNames({ ...INFO }, INFO)).toEqual([]);
  });

  it('finds values that are different, new or gone', () => {
    const info: NetworkInfo = {
      ...INFO,
      ip: '198.51.100.7',
      headers: [
        ['accept-language', 'en'],
        ['sec-gpc', '1'],
      ],
    };
    expect(getChangedNames(info, INFO)).toEqual([
      'IP address',
      'sec-gpc',
      'dnt',
    ]);
  });
});
