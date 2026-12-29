import { createSignal } from './signal';

const TEST_NUMBER = 7305284.916;

/** Reads regional settings: they often reveal the country and the language. */
function readIntl() {
  // hourCycle is reported only when the format includes hours.
  const { timeZone, locale, calendar, numberingSystem, hourCycle } =
    new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions();
  return {
    timeZone,
    locale,
    calendar,
    numberingSystem,
    hourCycle,
    number: new Intl.NumberFormat().format(TEST_NUMBER),
  };
}

export const intlSignal = createSignal('intl', 'Intl', readIntl);
