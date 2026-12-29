const LIST = new Intl.ListFormat('en', { type: 'conjunction' });

/** For example "Canvas, Audio, and Fonts". */
export function formatList(items: readonly string[]): string {
  return LIST.format(items);
}
