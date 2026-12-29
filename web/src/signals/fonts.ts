import { findFonts } from './findFonts';
import { createSignal } from './signal';

/** Fonts of different systems and of popular programs. */
const FONTS = [
  // macOS and iOS
  'American Typewriter',
  'Avenir Next',
  'Chalkboard SE',
  'Futura',
  'Geneva',
  'Gill Sans',
  'Helvetica Neue',
  'Hoefler Text',
  'Menlo',
  'Optima',
  'PingFang SC',
  // Windows
  'Bahnschrift',
  'Calibri',
  'Cambria',
  'Candara',
  'Consolas',
  'Constantia',
  'Corbel',
  'Ebrima',
  'Franklin Gothic Medium',
  'Gabriola',
  'Leelawadee UI',
  'Malgun Gothic',
  'Microsoft YaHei',
  'Segoe UI',
  'Sylfaen',
  // Linux and Android
  'Cantarell',
  'DejaVu Sans',
  'Droid Sans Mono',
  'Liberation Sans',
  'Noto Sans',
  'Roboto',
  'Ubuntu',
  // Installed with programs or by hand
  'Adobe Garamond Pro',
  'Agency FB',
  'Century Gothic',
  'Fira Code',
  'Garamond',
  'Haettenschweiler',
  'JetBrains Mono',
  'Minion Pro',
  'Myriad Pro',
  'Open Sans',
  'Source Code Pro',
];

/** Checks which fonts of the list are installed, by the width of a text. */
function readFonts() {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D is not available');
  }
  return {
    installed: findFonts(FONTS, (font, text) => {
      context.font = font;
      return context.measureText(text).width;
    }),
  };
}

export const fontsSignal = createSignal('fonts', 'Fonts', readFonts);
