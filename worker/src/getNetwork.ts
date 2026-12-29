import type { NetworkInfo } from './networkInfo';

/** Cloudflare adds these on the way: the browser did not send them. */
const ADDED_HEADER = /^(cf-|x-forwarded-|x-real-ip$|cdn-loop$)/;

/** A script on the page must not see these, even if a browser sends them. */
const SECRET_HEADERS = new Set(['cookie', 'authorization']);

/** Shows visitors what the server sees about them. Nothing is stored. */
export function getNetwork(request: Request): Response {
  // Absent outside Cloudflare, for example in tests.
  const cf = request.cf as Partial<IncomingRequestCfProperties> | undefined;

  const info: NetworkInfo = {
    ip: request.headers.get('CF-Connecting-IP'),
    country: cf?.country ?? null,
    asn: cf?.asn ?? null,
    httpProtocol: cf?.httpProtocol || null,
    tlsVersion: cf?.tlsVersion || null,
    tlsCipher: cf?.tlsCipher || null,
    headers: getBrowserHeaders(request.headers, cf?.clientAcceptEncoding),
  };

  return Response.json(info, { headers: { 'Cache-Control': 'no-store' } });
}

function getBrowserHeaders(
  headers: Headers,
  acceptEncoding: string | undefined,
): NetworkInfo['headers'] {
  const sent = new Headers(headers);
  // Cloudflare replaces this header and keeps the original apart: an empty
  // string if there was none.
  if (acceptEncoding) {
    sent.set('Accept-Encoding', acceptEncoding);
  } else if (acceptEncoding === '') {
    sent.delete('Accept-Encoding');
  }
  return [...sent].filter(
    ([name]) => !ADDED_HEADER.test(name) && !SECRET_HEADERS.has(name),
  );
}
