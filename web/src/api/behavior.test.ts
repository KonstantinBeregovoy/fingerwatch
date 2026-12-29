import { afterEach, expect, it, vi } from 'vitest';
import { deleteBehavior, sendBehavior } from './behavior';

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetch(answer: (url: string) => Response) {
  const stub = vi.fn((url: string, init: RequestInit) => {
    void init;
    return Promise.resolve(answer(url));
  });
  vi.stubGlobal('fetch', stub);
  return stub;
}

it('sendBehavior sends the numbers and the last own IDs', async () => {
  const result = { own: 0.9, others: null };
  const stub = stubFetch(() => Response.json(result));
  const ids = Array.from({ length: 110 }, (_, index) => `id${index}`);

  expect(await sendBehavior('new', [1, 2], ids)).toEqual(result);

  const [url, init] = stub.mock.calls[0];
  expect(url).toMatch(/\/api\/behavior$/);
  expect(init).toMatchObject({
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'new', vector: [1, 2], ownIds: ids.slice(10) }),
  });
});

it.each([null, {}, { own: '1', others: null }])(
  'sendBehavior fails on an unexpected answer: %j',
  async (answer) => {
    stubFetch(() => Response.json(answer));
    await expect(sendBehavior('new', [1], [])).rejects.toThrow(TypeError);
  },
);

it('deleteBehavior returns the IDs that are still on the server', async () => {
  stubFetch(
    (url) => new Response(null, { status: url.endsWith('b') ? 500 : 204 }),
  );
  expect(await deleteBehavior(['a', 'b', 'c'])).toEqual(['b']);
});
