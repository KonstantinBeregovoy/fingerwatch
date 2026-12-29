import { getScreenSize } from './getScreenSize';
import { createSignal } from './signal';

/** Reads the screen of the device, not the size of the window. */
function readScreen() {
  const { width, height, colorDepth } = window.screen;
  return {
    size: getScreenSize(width, height),
    devicePixelRatio: window.devicePixelRatio,
    colorDepth,
  };
}

export const screenSignal = createSignal('screen', 'Screen', readScreen);
