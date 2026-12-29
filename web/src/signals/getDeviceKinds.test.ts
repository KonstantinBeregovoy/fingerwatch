import { describe, expect, it } from 'vitest';
import { getDeviceKinds } from './getDeviceKinds';

describe('getDeviceKinds', () => {
  it('tells which kinds of devices there are, not how many', () => {
    expect(
      getDeviceKinds([
        { kind: 'audioinput' },
        { kind: 'audioinput' },
        { kind: 'audiooutput' },
      ]),
    ).toEqual({ camera: 'no', microphone: 'yes', speaker: 'yes' });
  });

  it('works without devices', () => {
    expect(getDeviceKinds([])).toEqual({
      camera: 'no',
      microphone: 'no',
      speaker: 'no',
    });
  });
});
