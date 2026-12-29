import { describe, expect, it } from 'vitest';
import { getNetwork } from './getNetwork';
import type { NetworkInfo } from './networkInfo';

async function read(headers: HeadersInit, cf?: object): Promise<NetworkInfo> {
  const request = new Request('https://example.com/api/network', { headers });
  return getNetwork(Object.assign(request, { cf })).json();
}

describe('getNetwork', () => {
  it('returns the address and the connection data', async () => {
    const info = await read(
      { 'CF-Connecting-IP': '203.0.113.7' },
      {
        country: 'NL',
        asn: 64500,
        httpProtocol: 'HTTP/3',
        tlsVersion: 'TLSv1.3',
        tlsCipher: 'AEAD-AES128-GCM-SHA256',
        city: 'Amsterdam',
      },
    );

    expect(info).toEqual({
      ip: '203.0.113.7',
      country: 'NL',
      asn: 64500,
      httpProtocol: 'HTTP/3',
      tlsVersion: 'TLSv1.3',
      tlsCipher: 'AEAD-AES128-GCM-SHA256',
      headers: [],
    });
  });

  it('returns null for what the server does not know', async () => {
    expect(await read({}, { tlsVersion: '' })).toEqual({
      ip: null,
      country: null,
      asn: null,
      httpProtocol: null,
      tlsVersion: null,
      tlsCipher: null,
      headers: [],
    });
    expect((await read({})).country).toBeNull();
  });

  it('lists only the headers that the browser sent', async () => {
    const { headers } = await read({
      'User-Agent': 'Test',
      'Accept-Language': 'en',
      'CF-Ray': '1',
      'CF-IPCountry': 'NL',
      'X-Forwarded-For': '203.0.113.7',
      'X-Forwarded-Proto': 'https',
      'X-Real-IP': '203.0.113.7',
      'CDN-Loop': 'cloudflare',
    });

    expect(headers).toEqual([
      ['accept-language', 'en'],
      ['user-agent', 'Test'],
    ]);
  });

  it('shows the encodings of the browser, not of Cloudflare', async () => {
    const headers = { 'Accept-Encoding': 'gzip, br' };

    expect(
      (await read(headers, { clientAcceptEncoding: 'gzip, br, zstd' })).headers,
    ).toEqual([['accept-encoding', 'gzip, br, zstd']]);
    expect((await read(headers)).headers).toEqual([
      ['accept-encoding', 'gzip, br'],
    ]);
    expect((await read(headers, { clientAcceptEncoding: '' })).headers).toEqual(
      [],
    );
  });

  it('never returns cookies or credentials', async () => {
    // Browsers drop these from a Request, so the test gives plain headers.
    const request = {
      headers: new Headers({ Cookie: 'id=1', Authorization: 'Basic x' }),
    } as Request;

    expect(((await getNetwork(request).json()) as NetworkInfo).headers).toEqual(
      [],
    );
  });

  it('forbids caches to keep the answer', () => {
    const request = new Request('https://example.com/api/network');

    expect(getNetwork(request).headers.get('Cache-Control')).toBe('no-store');
  });
});
