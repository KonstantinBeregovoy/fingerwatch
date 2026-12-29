const COMMON_RATES = [
  30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 200, 240, 280, 300, 360,
  480, 500, 540,
];
/** How far from a common rate a measurement may be, as a share of that rate. */
const TOLERANCE = 0.03;
/** A gap this many times longer or shorter than the usual one is an accident. */
const MAX_DIFFERENCE = 1.5;

/**
 * Refresh rate in Hz from the times of frames in milliseconds. It is rounded
 * to a common rate, so that small errors do not change the fingerprint.
 */
export function getRefreshRate(times: readonly number[]): number {
  const gaps = times.slice(1).map((time, index) => time - times[index]);
  // Not the middle one: a skipped frame only makes a gap longer, so when many
  // are skipped, the shorter gaps are the right ones.
  const usual = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 4)];
  if (!(usual > 0)) {
    throw new Error('Frame times are too coarse to measure');
  }

  // The average, because some browsers round the times to 1 ms.
  const similar = gaps.filter(
    (gap) => gap <= usual * MAX_DIFFERENCE && gap >= usual / MAX_DIFFERENCE,
  );
  const average =
    similar.reduce((total, gap) => total + gap, 0) / similar.length;
  const rate = 1000 / average;

  const closest = COMMON_RATES.reduce((best, common) =>
    Math.abs(common - rate) < Math.abs(best - rate) ? common : best,
  );
  return Math.abs(closest - rate) <= closest * TOLERANCE
    ? closest
    : Math.round(rate);
}
