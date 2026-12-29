// Puts the text of the page into the built index.html, for search engines and
// AI assistants that do not run scripts. Runs after `vite build`.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const WEB = join(import.meta.dirname, '..');
const PAGE = join(WEB, 'dist/index.html');
const TEMP = join(WEB, 'node_modules/.tmp/prerender');

interface Prerender {
  renderApp: () => string;
  renderFaqData: () => string;
}

await build({
  root: WEB,
  logLevel: 'warn',
  build: {
    ssr: 'src/prerender.tsx',
    outDir: TEMP,
    emptyOutDir: true,
    copyPublicDir: false,
  },
});
const { renderApp, renderFaqData } = (await import(
  pathToFileURL(join(TEMP, 'prerender.js')).href
)) as Prerender;

let html = await readFile(PAGE, 'utf8');
html = fill(html, '<!--app-->', renderApp());
html = fill(html, '<!--faq-data-->', renderFaqData());
await writeFile(PAGE, html);

function fill(page: string, mark: string, content: string): string {
  if (!page.includes(mark)) {
    throw new Error(`${mark} not found in dist/index.html`);
  }
  // A function, so that "$" in the content has no special meaning.
  return page.replace(mark, () => content);
}
