import { MAX_VALUE } from '../../../worker/src/behavior/behaviorApi';
import type { Motion } from './motionRecorder';
import type { Stroke } from './typingRecorder';

/** Everyone types the same text, so the rhythm of each key can be compared. */
export const PHRASE = 'my hands leave a trace';

/** Touch keyboards report the release at once, whatever the finger does. */
const MIN_HOLD_MS = 15;

/** Fewer events say nothing about the way a person moves. */
const MIN_SAMPLES = 10;

/**
 * Turns one try into numbers for the server. Each of them says how far the
 * person is from a typical one: 0 is not measured (or exactly typical). Without it all
 * vectors would point in the same direction. The typical values are rough.
 */
export function getVector(
  strokes: readonly (Stroke | null)[],
  motion: Motion,
): number[] {
  const typed = Array.from(PHRASE, (_, index) => strokes[index] ?? null);

  const holds = typed.map((stroke) => {
    const time = stroke?.up ? stroke.up - stroke.down : 0;
    return time >= MIN_HOLD_MS ? compare(time, 115, 25) : 0;
  });
  // From one press to the next, because the release is not always known.
  const pauses = typed.slice(1).map((next, index) => {
    const previous = typed[index];
    const time = next && previous ? next.down - previous.down : 0;
    return time > 0 ? compare(time, 235, 110) : 0;
  });
  const mouse = [
    ...describe(motion.mouseSpeeds, 0.5),
    ...describe(motion.mouseAccelerations, 0.01),
  ];
  const scroll = [
    ...describe(motion.scrollSteps, 30),
    ...describe(motion.scrollSpeeds, 1.5).slice(0, 1),
  ];

  return [holds, pauses, mouse, scroll].flatMap(balance);
}

function compare(value: number, typical: number, spread: number): number {
  const distance = (value - typical) / spread;
  return Math.max(-MAX_VALUE, Math.min(MAX_VALUE, distance));
}

/** The usual value and how much it changes, both in doublings. */
function describe(samples: number[], typical: number): [number, number] {
  const logs = samples.filter((value) => value > 0).map(Math.log2);
  if (logs.length < MIN_SAMPLES) {
    return [0, 0];
  }
  const mean = getMean(logs);
  const deviation = Math.sqrt(getMean(logs.map((log) => (log - mean) ** 2)));
  return [compare(mean, Math.log2(typical), 1), compare(deviation, 1.5, 0.5)];
}

function getMean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Groups count the same, no matter how many numbers they have. */
function balance(group: number[]): number[] {
  return group.map(
    (value) => Math.round((value / Math.sqrt(group.length)) * 1000) / 1000,
  );
}
