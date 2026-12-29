import { describe, expect, it } from 'vitest';
import { clearEtag, getEtag } from './etag';

const ID = '3b241101-e2bb-4255-8caf-4136c566a962';

function send(ifNoneMatch?: string) {
  return getEtag(
    new Request('https://example.com/api/etag', {
      headers: ifNoneMatch ? { 'If-None-Match': ifNoneMatch } : {},
    }),
  );
}

describe('getEtag', () => {
  it('gives a new visitor an image with a new ID', async () => {
    const response = send();
    const bytes = new Uint8Array(await response.arrayBuffer());

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('image/gif');
    expect(new TextDecoder().decode(bytes.slice(0, 6))).toBe('GIF89a');
    expect(response.headers.get('ETag')).toMatch(/^"[0-9a-f-]{36}"$/);
    expect(response.headers.get('X-Id-Returned')).toBe('0');
    expect(send().headers.get('ETag')).not.toBe(response.headers.get('ETag'));
  });

  it.each([`"${ID}"`, `W/"${ID}"`])(
    'recognizes the ID that came back: %s',
    async (etag) => {
      const response = send(etag);

      expect(response.status).toBe(304);
      expect(await response.text()).toBe('');
      expect(response.headers.get('ETag')).toBe(`"${ID}"`);
      expect(response.headers.get('X-Id-Returned')).toBe('1');
    },
  );

  it.each(['*', '"other"', ID, `"${ID}", "other"`])(
    'gives a new ID instead of a foreign value: %s',
    (etag) => {
      const response = send(etag);

      expect(response.status).toBe(200);
      expect(response.headers.get('ETag')).not.toContain(ID);
    },
  );

  it('lets only the browser of the visitor keep the image', () => {
    for (const response of [send(), send(`"${ID}"`)]) {
      expect(response.headers.get('Cache-Control')).toBe('private, no-cache');
    }
  });
});

it('clearEtag answers with success and no content', () => {
  expect(clearEtag().status).toBe(204);
});
