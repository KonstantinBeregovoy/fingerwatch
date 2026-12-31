import type { NetworkInfo } from '../../../worker/src/networkInfo';

/** Checks the answer: a page opened before an update gets it from the new API. */
export function isNetworkInfo(value: unknown): value is NetworkInfo {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const info: Partial<Record<keyof NetworkInfo, unknown>> = value;
  return (
    isTextOrNull(info.ip) &&
    isTextOrNull(info.country) &&
    (info.asn === null || typeof info.asn === 'number') &&
    isTextOrNull(info.httpProtocol) &&
    isTextOrNull(info.tlsVersion) &&
    isTextOrNull(info.tlsCipher) &&
    Array.isArray(info.headers) &&
    info.headers.every(isHeader)
  );
}

function isTextOrNull(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

function isHeader(value: unknown): value is [string, string] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((part) => typeof part === 'string')
  );
}
