import { describe, expect, it } from 'vitest';
import { createTestDb } from './behavior/createTestDb';
import { createRouter } from './createRouter';
import type { Handler } from './createRouter';

const { DB, BEHAVIOR_LIMIT } = createTestDb();

const router = createRouter(
  new Map<string, Map<string, Handler>>([
    ['/api/hello', new Map([['GET', () => Response.json({ hello: true })]])],
    [
      '/api/item/:id',
      new Map([['DELETE', async () => new Response(null, { status: 204 })]]),
    ],
  ]),
);

function send(path: string, init?: RequestInit, env = {}) {
  return router(new Request(`https://example.com${path}`, init), {
    DB,
    BEHAVIOR_LIMIT,
    ...env,
  });
}

describe('routing', () => {
  it('calls the handler of the path, with or without a query', async () => {
    expect(await (await send('/api/hello')).json()).toEqual({ hello: true });
    expect((await send('/api/hello?a=1')).status).toBe(200);
  });

  it.each(['/api/other', '/api/hello/more', '/'])(
    'answers 404 as JSON to %s',
    async (path) => {
      const response = await send(path);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: 'Not found' });
    },
  );

  it('answers 405 to another method and names the allowed ones', async () => {
    const response = await send('/api/hello', { method: 'POST' });

    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('GET');
  });
});

it('finds a path with an ID at the end', async () => {
  const status = async (path: string) =>
    (await send(path, { method: 'DELETE' })).status;

  expect(await status('/api/item/1')).toBe(204);
  expect(await status('/api/item/')).toBe(404);
  expect(await status('/api/item/1/2')).toBe(404);
});

describe('CORS', () => {
  it('answers the question before a request only in development', async () => {
    const init = { method: 'OPTIONS' };
    const env = { DEV_ORIGIN: 'http://localhost:5183' };

    const { status, headers } = await send('/api/hello', init, env);

    expect(status).toBe(204);
    expect(headers.get('Access-Control-Allow-Methods')).toContain('DELETE');
    expect((await send('/api/hello', init)).status).toBe(405);
  });

  it('lets no other origin read the answer in production', async () => {
    const response = await send('/api/hello', {
      headers: { Origin: 'http://localhost:5183' },
    });

    expect(response.headers.has('Access-Control-Allow-Origin')).toBe(false);
  });

  it.each(['/api/hello', '/api/other'])(
    'allows the local site in development: %s',
    async (path) => {
      const env = { DEV_ORIGIN: 'http://localhost:5183' };

      const { headers } = await send(path, {}, env);

      expect(headers.get('Access-Control-Allow-Origin')).toBe(
        'http://localhost:5183',
      );
      expect(headers.get('Access-Control-Expose-Headers')).toContain(
        'content-type',
      );
    },
  );
});
