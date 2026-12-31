import { withTimeout } from '../lib/withTimeout';

const SAMPLE_COUNT = 5000;
const SAMPLE_RATE = 44_100;
/** A 32-bit float keeps it exactly, so any difference is a change. */
const SAMPLE = 0.5;
/** Some browsers never finish rendering without a user gesture. */
const RENDER_TIMEOUT_MS = 1000;

/**
 * Saves known samples and reads them back, nothing is played. Brave changes
 * the samples of a site in the same way for the whole session, so rendering a
 * sound twice gives equal numbers there and shows nothing.
 */
export async function hasAudioNoise(): Promise<boolean> {
  const buffer = new AudioBuffer({
    length: SAMPLE_COUNT,
    sampleRate: SAMPLE_RATE,
  });
  buffer.getChannelData(0).fill(SAMPLE);
  return isChanged(buffer) || isChanged(await renderSamples());
}

/** An extension can change only the sound that a page renders. */
async function renderSamples(): Promise<AudioBuffer> {
  const context = new OfflineAudioContext(1, SAMPLE_COUNT, SAMPLE_RATE);
  const source = context.createConstantSource();
  source.offset.value = SAMPLE;
  source.connect(context.destination);
  source.start();
  return withTimeout(context.startRendering(), RENDER_TIMEOUT_MS);
}

function isChanged(buffer: AudioBuffer): boolean {
  return buffer.getChannelData(0).some((sample) => sample !== SAMPLE);
}
