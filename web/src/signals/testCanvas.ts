const SIZE = 200;
const SQUARE = 20;
const COLORS = [
  [255, 107, 53],
  [46, 196, 182],
  [95, 15, 128],
  [16, 32, 58],
] as const;

function getColor(x: number, y: number) {
  const index = Math.floor(x / SQUARE) + Math.floor(y / SQUARE);
  return COLORS[index % COLORS.length];
}

/**
 * Squares of known colors without letters or smooth edges. Every browser that
 * changes nothing gives back exactly these colors. One color for the whole
 * canvas is not enough: a browser can leave such a picture as it is.
 */
export function readTestCanvas(): Uint8ClampedArray {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D is not available');
  }
  for (let y = 0; y < SIZE; y += SQUARE) {
    for (let x = 0; x < SIZE; x += SQUARE) {
      context.fillStyle = `rgb(${getColor(x, y).join(' ')})`;
      context.fillRect(x, y, SQUARE, SQUARE);
    }
  }
  return context.getImageData(0, 0, SIZE, SIZE).data;
}

export function getExpectedPixels(): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      pixels.set([...getColor(x, y), 255], (y * SIZE + x) * 4);
    }
  }
  return pixels;
}
