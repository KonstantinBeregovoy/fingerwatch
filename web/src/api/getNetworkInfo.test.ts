import { afterEach, describe, expect, it, vi } from 'vitest';
import { getNetworkInfo } from './getNetworkInfo';

const INFO = {
  ip: '203.0.113.7',
  country: 'NL',
  asn: 64500,
  httpProtocol: 'HTTP/3',
  tlsVersion: null,
  tlsCipher: null,
  headers: [['user-agent', 'Test']],
};

function stubFetch(response: Response) {
  const fetchStub = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchStub);
  return fetchStub;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getNetworkInfo', () => {
  it('returns the answer, sends no cookies and does not wait forever', async () => {
    const fetchStub = stubFetch(Response.json(INFO));

    expect(await getNetworkInfo()).toEqual(INFO);
    expect(fetchStub).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/\/api\/network$/),
      expect.objectContaining({
        credentials: 'omit',
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('fails on an error status', async () => {
    stubFetch(Response.json({ error: 'Not found' }, { status: 404 }));

    await expect(getNetworkInfo()).rejects.toThrow('404');
  });

  it('fails when a page comes instead of data', async () => {
    stubFetch(new Response('<!doctype html>'));

    await expect(getNetworkInfo()).rejects.toThrow();
  });

  it.each([
    null,
    [],
    { ...INFO, ip: undefined },
    { ...INFO, asn: '64500' },
    { ...INFO, headers: null },
    { ...INFO, headers: [['user-agent']] },
  ])('fails on an unexpected answer: %j', async (answer) => {
    stubFetch(Response.json(answer));

    await expect(getNetworkInfo()).rejects.toThrow(TypeError);
  });
});
