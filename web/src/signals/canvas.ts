import { createSignal } from './signal';

const WIDTH = 400;
const HEIGHT = 200;

/**
 * Draws text, emoji and a gradient on a canvas that is never shown.
 * Fonts, antialiasing and the GPU make the pixels differ between devices.
 */
function readCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D is not available');
  }

  const gradient = context.createLinearGradient(0, 0, WIDTH, HEIGHT);
  gradient.addColorStop(0, '#ff6b35');
  gradient.addColorStop(0.5, '#2ec4b6');
  gradient.addColorStop(1, '#5f0f80');
  context.fillStyle = gradient;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.textBaseline = 'alphabetic';
  context.fillStyle = '#10203a';
  context.font = '22px Georgia, serif';
  context.fillText('Your browser left a trace 🔍🧭', 16, 52);
  context.fillStyle = 'rgba(255, 255, 255, 0.7)';
  context.font = '18px Verdana, sans-serif';
  context.fillText('No cookies were needed', 16.5, 108.5);
  context.font = '20px system-ui, sans-serif';
  context.fillText('Ææ Ğğ Щщ Ωω 漢 ≈ ∞ ₴', 16.25, 164.25);

  return {
    width: WIDTH,
    height: HEIGHT,
    pixels: context.getImageData(0, 0, WIDTH, HEIGHT).data,
  };
}

export const canvasSignal = createSignal('canvas', 'Canvas', readCanvas);
