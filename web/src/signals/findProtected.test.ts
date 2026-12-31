import { afterEach, describe, expect, it, vi } from 'vitest';
import { readAudio } from './audio';
import { findProtected } from './findProtected';
import { hasAudioNoise } from './hasAudioNoise';
import type { SignalResult } from './signal';

vi.mock('./audio', () => ({ readAudio: vi.fn() }));
vi.mock('./hasAudioNoise', () => ({
  hasAudioNoise: vi.fn(() => Promise.resolve(false)),
}));
vi.mock('./testCanvas', () => ({
  readTestCanvas: () => new Uint8ClampedArray([46, 196, 182, 255]),
  getExpectedPixels: () => new Uint8ClampedArray([46, 196, 182, 255]),
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('findProtected', () => {
  it('finds nothing in a browser that changes nothing', async () => {
    setUp({ audio: 201.89, toolbar: 90, screen: [1800, 1169] });
    expect(await find(255)).toEqual([]);
  });

  it('finds all three in a private Safari window', async () => {
    setUp({ audio: 201.498, toolbar: 0, screen: [1324, 1000] });
    expect(await find(254)).toEqual(['canvas', 'audio', 'screen']);
  });

  it('does not take a full-screen window for protection', async () => {
    setUp({ audio: 201.89, toolbar: 0, screen: [1324, 1000] });
    expect(await find(255)).toEqual([]);
  });

  it('keeps the real screen as trackable when only the sound has noise', async () => {
    setUp({ audio: 201.498, toolbar: 90, screen: [1800, 1169] });
    expect(await find(255)).toEqual(['audio']);
  });

  it('finds noise that stays the same for the whole session', async () => {
    setUp({ audio: 201.89, toolbar: 90, screen: [1800, 1169] });
    vi.mocked(hasAudioNoise).mockResolvedValueOnce(true);
    expect(await find(255)).toEqual(['audio']);
  });

  it('still compares the sounds if the known samples cannot be read', async () => {
    setUp({ audio: 201.498, toolbar: 90, screen: [1800, 1169] });
    vi.mocked(hasAudioNoise).mockRejectedValueOnce(
      new Error('AudioBuffer is not available'),
    );
    expect(await find(255)).toEqual(['audio']);
  });

  it('proves nothing if the second sound fails', async () => {
    setUp({ audio: 201.89, toolbar: 90, screen: [1800, 1169] });
    vi.mocked(readAudio).mockRejectedValue(new Error('timeout'));
    expect(await find(255)).toEqual([]);
  });
});

interface Browser {
  audio: number;
  toolbar: number;
  screen: [number, number];
}

function setUp({ audio, toolbar, screen: [width, height] }: Browser) {
  vi.mocked(readAudio).mockResolvedValue(audio);
  vi.stubGlobal('window', {
    innerWidth: 1324,
    innerHeight: 1000,
    outerWidth: 1324,
    outerHeight: 1000 + toolbar,
    screen: { width, height },
  });
}

async function find(alpha: number): Promise<string[]> {
  const pixels = new Uint8ClampedArray([254, 107, 53, alpha]);
  return [
    ...(await findProtected([
      createResult('canvas', { pixels }),
      createResult('audio', 201.89),
    ])),
  ];
}

function createResult(id: string, value: unknown): SignalResult {
  return { id, label: id, value, hash: id };
}
