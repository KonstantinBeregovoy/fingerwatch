import { expect, it } from 'vitest';
import { SIGNAL_NAMES } from '../content/signalNames';
import { BROWSER_SIGNALS } from './browserSignals';

it('keeps the order, because the nickname depends on it', async () => {
  // Without a browser every signal is "unavailable", but it has its ID.
  const results = await Promise.all(BROWSER_SIGNALS.map((read) => read()));
  const ids = results.map(({ id }) => id);

  expect(ids).toEqual([
    'canvas',
    'webgl',
    'audio',
    'intl',
    'navigator',
    'screen',
    'refresh-rate',
    'fonts',
    'media-devices',
  ]);
  expect(Object.keys(SIGNAL_NAMES)).toEqual(ids);
});
