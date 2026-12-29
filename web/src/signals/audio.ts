import { withTimeout } from '../lib/withTimeout';
import { createSignal } from './signal';
import { sumSamples } from './sumSamples';

const SAMPLE_COUNT = 5000;
const SAMPLE_RATE = 44_100;
/** Some browsers never finish rendering without a user gesture. */
const RENDER_TIMEOUT_MS = 1000;

/**
 * Renders a short tone in memory, nothing is played. Small differences in
 * floating-point math between browsers and CPUs change the samples.
 */
export async function readAudio() {
  const context = new OfflineAudioContext(1, SAMPLE_COUNT, SAMPLE_RATE);

  const oscillator = context.createOscillator();
  oscillator.type = 'triangle';
  oscillator.frequency.value = 1000;

  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -50;
  compressor.knee.value = 40;
  compressor.ratio.value = 12;
  compressor.attack.value = 0;
  compressor.release.value = 0.25;

  oscillator.connect(compressor);
  compressor.connect(context.destination);
  oscillator.start();

  const buffer = await withTimeout(context.startRendering(), RENDER_TIMEOUT_MS);
  return sumSamples(buffer.getChannelData(0));
}

export const audioSignal = createSignal('audio', 'Audio', readAudio);
