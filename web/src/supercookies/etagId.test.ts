import { afterEach, expect, it, vi } from 'vitest';
import { etagId } from './etagId';

function stubAnswer(headers: HeadersInit) {
  const fetchStub = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(null, { headers }));
  vi.stubGlobal('fetch', fetchStub);
  return fetchStub;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it.each([
  ['"abc"', '1', true],
  ['W/"abc"', '1', true],
  ['"abc"', '0', false],
])(
  'reads the ID from the ETag %s, returned: %s',
  async (tag, flag, isReturned) => {
    stubAnswer({ ETag: tag, 'X-Id-Returned': flag });

    expect(await etagId.read()).toEqual({ value: 'abc', isReturned });
  },
);

it('fails if the answer has no ID', async () => {
  stubAnswer({});

  await expect(etagId.read()).rejects.toThrow(TypeError);
});

it('clears with a POST to the same address', async () => {
  const fetchStub = stubAnswer({ ETag: '"abc"' });

  await etagId.read();
  await etagId.clear();

  const [[readUrl], [clearUrl, init]] = fetchStub.mock.calls;
  expect(clearUrl).toBe(readUrl);
  expect(init?.method).toBe('POST');
});
