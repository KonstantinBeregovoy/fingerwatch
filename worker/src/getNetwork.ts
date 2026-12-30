import type { NetworkInfo } from './networkInfo';

/**
 * Cloudflare adds or rewrites these on the way, so they are not what the
 * browser sent. The original `accept-encoding` cannot be restored: even
 * `cf.clientAcceptEncoding` comes without `zstd`.
 */
const CLOUDFLARE_HEADER =
  /^(cf-|x-forwarded-|x-real-ip$|cdn-loop$|connection$|accept-encoding$)/;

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
    headers: getBrowserHeaders(request.headers),
  };

  return Response.json(info, { headers: { 'Cache-Control': 'no-store' } });
}

function getBrowserHeaders(headers: Headers): NetworkInfo['headers'] {
  return [...headers].filter(
    ([name]) => !CLOUDFLARE_HEADER.test(name) && !SECRET_HEADERS.has(name),
  );
}
