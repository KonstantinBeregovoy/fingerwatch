import { describe, expect, it } from 'vitest';
import {
  MAX_VALUE,
  VECTOR_LENGTH,
} from '../../../worker/src/behavior/behaviorApi';
import { getSimilarity } from '../../../worker/src/behavior/getSimilarity';
import { getVector, PHRASE } from './getVector';
import type { Motion } from './motionRecorder';

const NO_MOTION: Motion = {
  mouseSpeeds: [],
  mouseAccelerations: [],
  scrollSteps: [],
  scrollSpeeds: [],
};

/** Types the phrase with the given times for every position. */
function type(
  getDwell: (index: number) => number,
  getFlight: (index: number) => number,
) {
  let time = 1000;
  return Array.from(PHRASE, (_, index) => {
    const down = time;
    const up = down + getDwell(index);
    time = up + getFlight(index);
    return { down, up };
  });
}

describe('getVector', () => {
  it('has the length and the limits that the server expects', () => {
    const vector = getVector(
      type(
        () => 5000,
        () => 9000,
      ),
      {
        mouseSpeeds: Array<number>(20).fill(1e9),
        mouseAccelerations: Array<number>(20).fill(1e-9),
        scrollSteps: Array<number>(20).fill(1e9),
        scrollSpeeds: Array<number>(20).fill(1e9),
      },
    );
    expect(vector).toHaveLength(VECTOR_LENGTH);
    expect(vector.every((value) => Math.abs(value) <= MAX_VALUE)).toBe(true);
    expect(vector.every((value) => value !== 0)).toBe(true);
  });

  it('is zero where nothing was measured', () => {
    const strokes = Array.from(PHRASE, () => null);
    expect(getVector(strokes, NO_MOTION).every((value) => value === 0)).toBe(
      true,
    );
  });

  it('still has the pauses when a keyboard reports no real releases', () => {
    const strokes = type(
      () => 1,
      (index) => 100 + index,
    );
    const vector = getVector(strokes, NO_MOTION);
    expect(vector.filter((value) => value !== 0)).toHaveLength(
      PHRASE.length - 1,
    );
  });

  it('tells the same rhythm from another one', () => {
    const rhythm = (index: number) => 100 + ((index * 37) % 90);
    const otherRhythm = (index: number) => 100 + ((index * 53 + 40) % 90);
    const jitter = (index: number) => ((index * 7) % 11) - 5;

    const first = getVector(type(rhythm, rhythm), NO_MOTION);
    const again = getVector(
      type(
        (index) => rhythm(index) + jitter(index),
        (index) => rhythm(index) - jitter(index),
      ),
      NO_MOTION,
    );
    const other = getVector(type(otherRhythm, otherRhythm), NO_MOTION);

    expect(getSimilarity(first, again)).toBeGreaterThan(0.95);
    expect(getSimilarity(first, other)).toBeLessThan(0.8);
  });
});
