import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Realm } from './finding';
import { findSpoofing } from './findSpoofing';
import { openFrame } from './openFrame';
import { readWorkerValues } from './readWorkerValues';

// The built-ins need a real browser and have their own tests.
vi.mock('./builtIns', () => ({ BUILT_INS: [] }));
vi.mock('./openFrame', () => ({ openFrame: vi.fn() }));
vi.mock('./readWorkerValues', () => ({ readWorkerValues: vi.fn() }));

const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
const close = vi.fn();

beforeEach(() => {
  vi.stubGlobal('window', createRealm('en-US'));
  vi.mocked(openFrame).mockReturnValue({ realm: createRealm('en-US'), close });
  vi.mocked(readWorkerValues).mockResolvedValue({
    language: 'en-US',
    intl: timeZone,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  close.mockClear();
});

describe('findSpoofing', () => {
  it('finds nothing in a clean browser and removes the frame', async () => {
    expect(await findSpoofing()).toEqual({ findings: [], isPartial: false });
    expect(close).toHaveBeenCalledOnce();
  });

  it('compares with the worker when the frame is blocked', async () => {
    vi.mocked(openFrame).mockReturnValue(undefined);
    vi.mocked(readWorkerValues).mockResolvedValue({ language: 'de-DE' });
    expect(await findSpoofing()).toEqual({
      findings: [
        {
          type: 'different',
          value: 'language',
          readings: { page: 'en-US', frame: undefined, worker: 'de-DE' },
        },
      ],
      isPartial: true,
    });
  });

  it('compares with the frame when the worker is blocked', async () => {
    vi.mocked(openFrame).mockReturnValue({
      realm: createRealm('de-DE'),
      close,
    });
    vi.mocked(readWorkerValues).mockRejectedValue(new Error('blocked'));
    const { findings, isPartial } = await findSpoofing();
    expect(findings).toHaveLength(1);
    expect(isPartial).toBe(true);
  });

  it('does not fail when the page does not give its values', async () => {
    vi.stubGlobal('window', {});
    expect(await findSpoofing()).toEqual({ findings: [], isPartial: true });
  });
});

/** Only what the comparison reads. */
function createRealm(language: string): Realm {
  return { navigator: { language }, Intl } as Realm;
}
