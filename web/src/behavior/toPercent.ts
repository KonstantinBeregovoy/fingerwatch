/** Opposite vectors are as little similar as unrelated ones: 0%. */
export function toPercent(similarity: number): number {
  return Math.round(Math.max(0, similarity) * 100);
}
