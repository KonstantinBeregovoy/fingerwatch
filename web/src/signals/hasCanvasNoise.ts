/**
 * The picture is drawn without transparent pixels, and the test canvas has
 * known colors. Safari adds noise around the letters and to the transparency,
 * Firefox can change any color.
 */
export function hasCanvasNoise(
  picture: Uint8ClampedArray,
  test: Uint8ClampedArray,
  expected: Uint8ClampedArray,
): boolean {
  return (
    picture.some((value, index) => index % 4 === 3 && value !== 255) ||
    test.some((value, index) => value !== expected[index])
  );
}
