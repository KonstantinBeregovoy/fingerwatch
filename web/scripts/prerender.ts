// Puts the text of the pages into the built HTML files, for search engines and
// AI assistants that do not run scripts. Runs after `vite build`.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const WEB = join(import.meta.dirname, '..');
const PAGE = join(WEB, 'dist/index.html');
const BROWSERS_PAGE = join(WEB, 'dist/browsers/index.html');
const TEMP = join(WEB, 'node_modules/.tmp/prerender');

interface Prerender {
  renderApp: () => string;
  renderBrowsersPage: () => string;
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
const { renderApp, renderBrowsersPage, renderFaqData } = (await import(
  pathToFileURL(join(TEMP, 'prerender.js')).href
)) as Prerender;

let html = await readFile(PAGE, 'utf8');
html = fill(html, '<!--app-->', renderApp());
html = fill(html, '<!--faq-data-->', renderFaqData());
await writeFile(PAGE, html);

const browsersHtml = await readFile(BROWSERS_PAGE, 'utf8');
await writeFile(
  BROWSERS_PAGE,
  fill(browsersHtml, '<!--app-->', renderBrowsersPage()),
);

function fill(page: string, mark: string, content: string): string {
  if (!page.includes(mark)) {
    throw new Error(`${mark} not found in the built page`);
  }
  // A function, so that "$" in the content has no special meaning.
  return page.replace(mark, () => content);
}
