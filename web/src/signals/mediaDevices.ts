import { runWhileVisible } from '../lib/runWhileVisible';
import { withTimeout } from '../lib/withTimeout';
import { getDeviceKinds } from './getDeviceKinds';
import { createSignal } from './signal';

/** Some browsers do not answer until the visitor is on the page. */
const ANSWER_TIMEOUT_MS = 3000;

/** Asks which kinds of devices there are. No permission is requested. */
async function readMediaDevices() {
  return getDeviceKinds(
    await runWhileVisible(() =>
      withTimeout(navigator.mediaDevices.enumerateDevices(), ANSWER_TIMEOUT_MS),
    ),
  );
}

export const mediaDevicesSignal = createSignal(
  'media-devices',
  'Media devices',
  readMediaDevices,
);
