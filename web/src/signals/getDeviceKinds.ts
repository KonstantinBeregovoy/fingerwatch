/**
 * Only whether a device of each kind is there. Without a permission browsers
 * report at most one of each kind, so the number would be wrong.
 */
export function getDeviceKinds(
  devices: readonly Pick<MediaDeviceInfo, 'kind'>[],
) {
  const has = (kind: MediaDeviceKind) =>
    devices.some((device) => device.kind === kind) ? 'yes' : 'no';
  return {
    camera: has('videoinput'),
    microphone: has('audioinput'),
    speaker: has('audiooutput'),
  };
}
