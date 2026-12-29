// кандидат в Bereg DS

/** Index of the tab a key moves to, or `null` if the key does not navigate. */
export function getNextTabIndex(
  key: string,
  current: number,
  count: number,
): number | null {
  switch (key) {
    case 'ArrowRight':
      return (current + 1) % count;
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
