import { readAudio } from './audio';
import { getScreenSize } from './getScreenSize';
import { hasAudioNoise } from './hasAudioNoise';
import { hasCanvasNoise } from './hasCanvasNoise';
import { getExpectedPixels, readTestCanvas } from './testCanvas';
import type { SignalResult } from './signal';

/**
 * IDs of the signals that the browser visibly changes to protect the visitor.
 * It checks the values themselves and never the name of the browser. Another
 * kind of protection, such as the same value for everyone, is not visible here.
 */
export async function findProtected(
  results: readonly SignalResult[],
): Promise<ReadonlySet<string>> {
  const getValue = (id: string) =>
    results.find((result) => result.id === id)?.value;
  const ids = new Set<string>();

  if (isNoisyCanvas(getValue('canvas'))) {
    ids.add('canvas');
  }
  if (await isNoisyAudio(getValue('audio'))) {
    ids.add('audio');
  }
  // A full-screen window has the size of the screen in any browser, so this
  // alone proves nothing. Together with noise it does.
  if (ids.size > 0 && isWindowInsteadOfScreen()) {
    ids.add('screen');
  }
  return ids;
}

function isNoisyCanvas(value: unknown): boolean {
  if (!hasPixels(value)) {
    return false;
  }
  try {
    return hasCanvasNoise(value.pixels, readTestCanvas(), getExpectedPixels());
  } catch {
    return false;
  }
}

/**
 * Known samples come back changed, or the same sound rendered again gives
 * another number.
 */
async function isNoisyAudio(value: unknown): Promise<boolean> {
  if (typeof value !== 'number') {
    return false;
  }
  try {
    return (await hasChangedSamples()) || (await readAudio()) !== value;
  } catch {
    return false;
  }
}

/** If this check cannot run, the sound is still compared. */
async function hasChangedSamples(): Promise<boolean> {
  try {
    return await hasAudioNoise();
  } catch {
    return false;
  }
}

function isWindowInsteadOfScreen(): boolean {
  const { innerWidth, innerHeight, outerWidth, outerHeight, screen } = window;
  return (
    getScreenSize(screen.width, screen.height) ===
      getScreenSize(innerWidth, innerHeight) &&
    outerWidth === innerWidth &&
    outerHeight === innerHeight
  );
}

function hasPixels(value: unknown): value is { pixels: Uint8ClampedArray } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'pixels' in value &&
    value.pixels instanceof Uint8ClampedArray
  );
}
