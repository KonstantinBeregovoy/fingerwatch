import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Finding } from '../spoofing/finding';
import { SpoofingConclusion } from './SpoofingConclusion';

const WRAPPED: Finding = {
  type: 'replaced',
  value: 'webgl',
  name: 'getParameter',
  trait: 'wrapped',
};
const DIFFERENT: Finding = {
  type: 'different',
  value: 'language',
  readings: { page: 'fr', frame: 'en' },
};

const NOTHING = 'We found nothing.';
const CHANGED = 'Yes, it looks like it.';
const CANNOT_TELL = 'We cannot tell.';
const CHANGED_TABLE = 'Changed values';
const FUNCTIONS_TABLE = 'Functions with traces of a script';
const FALSE_VALUE = 'A false value';
const WATCH = 'only watch who asks for them';

describe('SpoofingConclusion', () => {
  it('says that nothing was found', () => {
    expect(getShown([])).toEqual([NOTHING]);
  });

  it('does not say that a value is changed when only a function is wrapped', () => {
    expect(getShown([WRAPPED])).toEqual([CANNOT_TELL, FUNCTIONS_TABLE, WATCH]);
  });

  it('says that a value is changed when the answers differ', () => {
    expect(getShown([DIFFERENT])).toEqual([
      CHANGED,
      CHANGED_TABLE,
      FALSE_VALUE,
    ]);
  });

  it('says that a value is changed when it has noise', () => {
    expect(getShown([], ['canvas'])).toEqual([
      CHANGED,
      CHANGED_TABLE,
      FALSE_VALUE,
    ]);
  });

  it('shows both kinds', () => {
    expect(getShown([WRAPPED, DIFFERENT])).toEqual([
      CHANGED,
      CHANGED_TABLE,
      FUNCTIONS_TABLE,
      FALSE_VALUE,
      WATCH,
    ]);
  });
});

/** Which of the texts are on the page. */
function getShown(findings: Finding[], noisyIds: string[] = []): string[] {
  const html = renderToStaticMarkup(
    <SpoofingConclusion
      spoofing={{ findings, isPartial: false }}
      noisyIds={new Set(noisyIds)}
    />,
  );
  return [
    NOTHING,
    CHANGED,
    CANNOT_TELL,
    CHANGED_TABLE,
    FUNCTIONS_TABLE,
    FALSE_VALUE,
    WATCH,
  ].filter((text) => html.includes(text));
}
