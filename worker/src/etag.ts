/** Tells the page if the browser brought the ID back: "1" or "0". */
export const RETURNED_HEADER = 'X-Id-Returned';

/** Transparent GIF, 1×1. */
const PIXEL = Uint8Array.from(
  atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'),
  (char) => char.charCodeAt(0),
);

/** Proxies may turn "id" into the weak W/"id". */
const ID_ETAG =
  /^(?:W\/)?"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})"$/;

/**
 * An image whose ETag is an ID of the visitor. The browser keeps the image in
 * its cache and sends the ETag back with the next request. Nothing is stored
 * on the server.
 */
export function getEtag(request: Request): Response {
  const id = request.headers.get('If-None-Match')?.match(ID_ETAG)?.[1];
  const headers = {
    ETag: `"${id ?? crypto.randomUUID()}"`,
    // Keep the image, but ask the server each time. Not for shared caches:
    // they would give one ID to many visitors.
    'Cache-Control': 'private, no-cache',
    [RETURNED_HEADER]: id ? '1' : '0',
  };

  return id
    ? new Response(null, { status: 304, headers })
    : new Response(PIXEL, {
        headers: { ...headers, 'Content-Type': 'image/gif' },
      });
}

/**
 * Makes the browser forget the ID: after a successful POST it drops the cached
 * answer of the same address (RFC 9111, section 4.4).
 */
export function clearEtag(): Response {
  return new Response(null, { status: 204 });
}
