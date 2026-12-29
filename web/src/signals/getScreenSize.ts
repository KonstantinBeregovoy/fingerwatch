/**
 * Long side first: some phones swap width and height when they are turned,
 * and that must not change the fingerprint.
 */
export function getScreenSize(width: number, height: number): string {
  return `${Math.max(width, height)} × ${Math.min(width, height)}`;
}
