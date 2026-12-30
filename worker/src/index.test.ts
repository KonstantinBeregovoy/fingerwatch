import { expect, it } from 'vitest';
import { createTestDb } from './behavior/createTestDb';
import { VECTOR_LENGTH } from './behavior/behaviorApi';
import worker from './index';

const ID = '3b241101-e2bb-4255-8caf-4136c566a962';

it('sends every address and method of the API to its handler', async () => {
  const env = createTestDb();
  const send = (method: string, path: string, body?: object) =>
    worker.fetch(
      new Request(`https://example.com${path}`, {
        method,
        ...(body && {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
      }),
      env,
    );

  expect(await (await send('GET', '/api/network')).json()).toHaveProperty('ip');
  expect((await send('GET', '/api/etag')).headers.has('ETag')).toBe(true);
  expect((await send('POST', '/api/etag')).status).toBe(204);

  const vector = Array<number>(VECTOR_LENGTH).fill(1);
  const saved = await send('POST', '/api/behavior', {
    id: ID,
    vector,
    ownIds: [],
  });
  expect(saved.status).toBe(201);
  expect(env.getRows()).toHaveLength(1);

  expect((await send('DELETE', `/api/behavior/${ID}`)).status).toBe(204);
  expect(env.getRows()).toEqual([]);
});
