import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { NetworkConclusion } from './NetworkConclusion';

const GPC_ON = '</strong> is on:';
const GPC_OFF = '</strong> is off or not supported';

describe('NetworkConclusion', () => {
  it('says that Global Privacy Control is on', () => {
    const html = render([['sec-gpc', '1']]);
    expect(html).toContain(GPC_ON);
    expect(html).not.toContain(GPC_OFF);
  });

  it('says that Global Privacy Control is off without the header', () => {
    const html = render([]);
    expect(html).toContain(GPC_OFF);
    expect(html).not.toContain(GPC_ON);
  });
});

function render(headers: NetworkInfo['headers']): string {
  const info: NetworkInfo = {
    ip: null,
    country: null,
    asn: null,
    httpProtocol: null,
    tlsVersion: null,
    tlsCipher: null,
    headers,
  };
  return renderToStaticMarkup(<NetworkConclusion info={info} />);
}
