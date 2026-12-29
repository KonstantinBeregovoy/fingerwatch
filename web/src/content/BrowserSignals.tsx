import { CardList } from './CardList';

const SIGNALS = [
  {
    title: 'Canvas',
    text: 'We paint three lines of text and two emoji over a color gradient, out of sight, then look at every pixel. Different devices often smooth letters and blend colors slightly differently.',
  },
  {
    title: 'WebGL',
    text: 'Most browsers tell any page roughly which graphics chip they run on and what that chip can do. We also draw one triangle, because chips and drivers can color its pixels a little differently.',
  },
  {
    title: 'Audio',
    text: 'We generate a fraction of a second of sound and never play it. Browsers and processors do the math slightly differently, so the resulting number can differ too.',
  },
  {
    title: 'Intl',
    text: 'How your browser writes dates and numbers, and which time zone it is in. A VPN can move your IP address to another country, but your clock stays at home.',
  },
  {
    title: 'navigator',
    text: 'Three simple facts: how many processor cores you have, your browser language and, in Chromium browsers, roughly how much memory. Each one is common, but together they narrow the search.',
  },
  {
    title: 'Screen',
    text: 'The size of the screen, how many real pixels make one page pixel, and the color depth. Zooming the page or using another monitor can change them.',
  },
  {
    title: 'Refresh rate',
    text: 'How many times per second the browser redraws the page. The page measures the time between a few dozen frames. Many screens give 60, gaming and newer ones 120 or more. Some browsers and power saving modes limit it.',
  },
  {
    title: 'Fonts',
    text: 'The page measures the width of a text in fonts from a fixed list. If the width differs from the standard font, that font is probably installed. The list can tell about your system and programs.',
  },
  {
    title: 'Media devices',
    text: 'Whether the browser reports a camera, a microphone and a speaker. The page does not ask for access, so it cannot see their names or how many there are, and it does not turn them on. Some browsers hide a device, so “no” does not always mean that you do not have it.',
  },
];

/** How each signal of the Browser tab works. */
export function BrowserSignals() {
  return <CardList heading="How each signal works" items={SIGNALS} />;
}
