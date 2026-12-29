import { describe, expect, it } from 'vitest';
import { readValues } from './readValues';

describe('readValues', () => {
  it('leaves out what the browser does not give', () => {
    const navigator = {
      hardwareConcurrency: 8,
      language: 'en-US',
    } as Navigator;
    expect(readValues({ navigator, Intl })).toEqual({
      hardwareConcurrency: '8',
      deviceMemory: undefined,
      language: 'en-US',
      intl: new Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  });
});
