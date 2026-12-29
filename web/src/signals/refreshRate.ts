import { runWhileVisible } from '../lib/runWhileVisible';
import { withTimeout } from '../lib/withTimeout';
import { getRefreshRate } from './getRefreshRate';
import { createSignal } from './signal';

const FRAME_COUNT = 40;
/** A covered window may get no frames at all, so the measurement may never end. */
const MEASURE_TIMEOUT_MS = 3000;

/** Measures how often the screen is redrawn, in frames per second. */
async function readRefreshRate() {
  return getRefreshRate(
    await runWhileVisible(() =>
      withTimeout(collectFrameTimes(FRAME_COUNT), MEASURE_TIMEOUT_MS),
    ),
  );
}

function collectFrameTimes(count: number): Promise<number[]> {
  return new Promise((resolve) => {
    const times: number[] = [];
    const onFrame = (time: number) => {
      times.push(time);
      if (times.length < count) {
        requestAnimationFrame(onFrame);
      } else {
        resolve(times);
      }
    };
    requestAnimationFrame(onFrame);
  });
}

export const refreshRateSignal = createSignal(
  'refresh-rate',
  'Refresh rate',
  readRefreshRate,
);
