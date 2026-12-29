/**
 * Cosine similarity: 1 for the same direction, 0 for unrelated vectors, -1 for
 * opposite ones. Zero means "not measured", so only the numbers that both
 * vectors have are compared: a missing mouse does not make another person.
 */
export function getSimilarity(a: readonly number[], b: readonly number[]) {
  let product = 0;
  let squareA = 0;
  let squareB = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== 0 && b[i] !== 0) {
      product += a[i] * b[i];
      squareA += a[i] ** 2;
      squareB += b[i] ** 2;
    }
  }
  return squareA > 0 ? product / Math.sqrt(squareA * squareB) : 0;
}
