import { audioSignal } from './audio';
import { canvasSignal } from './canvas';
import { fontsSignal } from './fonts';
import { intlSignal } from './intl';
import { mediaDevicesSignal } from './mediaDevices';
import { navigatorSignal } from './navigator';
import { refreshRateSignal } from './refreshRate';
import { screenSignal } from './screen';
import { webglSignal } from './webgl';

/** All signals of the Browser tab. The order is part of the nickname. */
export const BROWSER_SIGNALS = [
  canvasSignal,
  webglSignal,
  audioSignal,
  intlSignal,
  navigatorSignal,
  screenSignal,
  refreshRateSignal,
  fontsSignal,
  mediaDevicesSignal,
];
