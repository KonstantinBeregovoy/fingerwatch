/** Wide and narrow letters: their widths differ between fonts the most. */
const TEXT = 'mmmmmmmmmmlliWQ@&0Oo';
const SIZE = '72px';
const FALLBACKS = ['monospace', 'sans-serif', 'serif'] as const;

/**
 * Finds installed fonts. The browser draws a missing font with the fallback
 * one, so the text gets the same width as with the fallback alone. Several
 * fallbacks are needed, because a font can be as wide as one of them.
 */
export function findFonts(
  names: readonly string[],
  measure: (font: string, text: string) => number,
): string[] {
  const fallbacks = FALLBACKS.map((fallback) => ({
    fallback,
    width: measure(`${SIZE} ${fallback}`, TEXT),
  }));
  return names.filter((name) =>
    fallbacks.some(
      ({ fallback, width }) =>
        measure(`${SIZE} "${name}", ${fallback}`, TEXT) !== width,
    ),
  );
}
