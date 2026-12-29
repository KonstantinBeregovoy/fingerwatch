import { createSignal, UNAVAILABLE } from './signal';

/** Reads the hardware and the language that the browser reports. */
function readNavigator() {
  // deviceMemory exists only in Chromium, so TypeScript does not know it.
  const {
    hardwareConcurrency,
    deviceMemory,
    language,
  }: Navigator & {
    deviceMemory?: number;
  } = navigator;
  return {
    hardwareConcurrency,
    deviceMemory: deviceMemory ?? UNAVAILABLE,
    language,
  };
}

export const navigatorSignal = createSignal(
  'navigator',
  'navigator',
  readNavigator,
);
