const SAMPLE_COUNT = 5000;
const SAMPLE_RATE = 44_100;
/** A 32-bit float keeps it exactly, so any difference is a change. */
const SAMPLE = 0.5;

/**
 * Saves known samples and reads them back, nothing is played. Brave changes
 * the samples of a site in the same way for the whole session, so rendering a
 * sound twice gives equal numbers there and shows nothing.
 */
export function hasAudioNoise(): boolean {
  const buffer = new AudioBuffer({
    length: SAMPLE_COUNT,
    sampleRate: SAMPLE_RATE,
  });
  buffer.getChannelData(0).fill(SAMPLE);
  return buffer.getChannelData(0).some((sample) => sample !== SAMPLE);
}
