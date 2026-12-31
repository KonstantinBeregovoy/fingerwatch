/** Signals that the site can see being protected. */
export type ProtectedSignal = 'canvas' | 'audio' | 'screen';

/** What one window showed on the Browser tab. */
export interface WindowResult {
  /** Signals marked as "Can track you". */
  canTrack: number;
  /** Signals marked as protected. Others can also be not available. */
  protectedSignals: readonly ProtectedSignal[];
  /** The browser asked not to sell the data: the `sec-gpc` header. */
  asksNotToSell: boolean;
}

export interface BrowserResult {
  name: string;
  version: string;
  normal: WindowResult;
  private: WindowResult;
  hasSameNickname: boolean;
  /** What was different between the two windows, in plain words. */
  difference: string;
}

export interface Measurement {
  /** Like 2026-12-30. */
  date: string;
  device: string;
  /** How many signals the test counted. */
  signalCount: number;
  /** What else is worth saying about this measurement. */
  notes: readonly string[];
  /** In alphabetical order: this is not a rating. */
  browsers: readonly BrowserResult[];
}

/**
 * To update the page, add a new measurement at the top. Old ones stay on the
 * page under "Earlier results". If the set of browsers changes, update their
 * names in browsers/index.html and public/llms.txt too.
 */
export const MEASUREMENTS: readonly [Measurement, ...Measurement[]] = [
  {
    date: '2026-12-30',
    device: 'one Mac with an Apple M5 chip, macOS 27',
    signalCount: 8,
    notes: [
      'The IP address was the same in all eight windows: a private window does not hide it.',
      'On 31 December we repeated the check in Brave 159, Chrome 159 and Firefox 162 with new, empty profiles. The counts were the same, and in Firefox only the number of processor cores changed again.',
    ],
    browsers: [
      {
        name: 'Brave',
        version: '159',
        normal: {
          canTrack: 6,
          protectedSignals: ['canvas', 'audio'],
          asksNotToSell: true,
        },
        private: {
          canTrack: 6,
          protectedSignals: ['canvas', 'audio'],
          asksNotToSell: true,
        },
        hasSameNickname: false,
        difference:
          'The noise in the picture and the sound was new. The number of processor cores can change too: we saw 4 and 8 on a Mac with 10.',
      },
      {
        name: 'Chrome',
        version: '159',
        normal: { canTrack: 8, protectedSignals: [], asksNotToSell: false },
        private: { canTrack: 8, protectedSignals: [], asksNotToSell: false },
        hasSameNickname: true,
        difference:
          'None of the eight signals. The request named two languages instead of four.',
      },
      {
        name: 'Firefox',
        version: '163',
        normal: { canTrack: 8, protectedSignals: [], asksNotToSell: false },
        private: { canTrack: 8, protectedSignals: [], asksNotToSell: true },
        hasSameNickname: false,
        difference:
          'The number of processor cores: 8 instead of 10. The count does not show it, but it was enough for a new nickname. The private window also asked not to sell your data.',
      },
      {
        name: 'Safari',
        version: '27.2',
        normal: { canTrack: 8, protectedSignals: [], asksNotToSell: false },
        private: {
          canTrack: 5,
          protectedSignals: ['canvas', 'audio', 'screen'],
          asksNotToSell: false,
        },
        hasSameNickname: false,
        difference:
          'Noise in the picture and the sound, and the size of the window instead of the screen.',
      },
    ],
  },
];
