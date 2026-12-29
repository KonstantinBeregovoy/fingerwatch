import { describe, expect, it } from 'vitest';
import { findFonts } from './findFonts';

const WIDTHS: Record<string, number> = {
  monospace: 100,
  'sans-serif': 110,
  serif: 120,
  Wide: 200,
  // As wide as one of the fallbacks.
  Menlo: 100,
};

/** Like a browser: takes the first font of the list that is installed. */
function measure(font: string): number {
  const families = font
    .replace(/^\S+ /, '')
    .split(', ')
    .map((family) => family.replaceAll('"', ''));
  const installed = families.find((family) => family in WIDTHS);
  return installed === undefined ? 0 : WIDTHS[installed];
}

describe('findFonts', () => {
  it('returns installed fonts in the order of the list', () => {
    expect(findFonts(['Wide', 'Missing', 'Menlo'], measure)).toEqual([
      'Wide',
      'Menlo',
    ]);
  });

  it('returns nothing when no font is installed', () => {
    expect(findFonts(['Missing'], measure)).toEqual([]);
  });
});
