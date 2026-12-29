import type { NetworkInfo } from '../../../worker/src/networkInfo';

export interface NetworkRow {
  name: string;
  value: string;
}

export function getConnectionRows(info: NetworkInfo): NetworkRow[] {
  return [
    { name: 'IP address', value: info.ip ?? 'unknown' },
    {
      name: 'Country',
      value:
        info.country === 'T1'
          ? 'Tor network (T1)'
          : (info.country ?? 'unknown'),
    },
    { name: 'Network (ASN)', value: info.asn?.toString() ?? 'unknown' },
    { name: 'HTTP protocol', value: info.httpProtocol ?? 'unknown' },
    { name: 'TLS version', value: info.tlsVersion ?? 'unknown' },
    { name: 'TLS cipher', value: info.tlsCipher ?? 'unknown' },
  ];
}

export function getHeaderRows(info: NetworkInfo): NetworkRow[] {
  return info.headers.map(([name, value]) => ({ name, value }));
}

/** Names of the values that are new, different or gone since the last check. */
export function getChangedNames(
  info: NetworkInfo,
  lastInfo: NetworkInfo,
): string[] {
  const now = getValues(info);
  const before = getValues(lastInfo);
  return [...new Set([...now.keys(), ...before.keys()])].filter(
    (name) => now.get(name) !== before.get(name),
  );
}

function getValues(info: NetworkInfo): Map<string, string> {
  return new Map(
    [...getConnectionRows(info), ...getHeaderRows(info)].map(
      ({ name, value }) => [name, value],
    ),
  );
}
