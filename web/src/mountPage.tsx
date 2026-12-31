import { StrictMode, type ReactNode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import 'bereg-ds/bereg-ds.css';

/** Shows a page. The built one already has the text: see scripts/prerender.ts. */
export function mountPage(page: ReactNode) {
  const root = document.getElementById('root');
  if (!root) {
    throw new Error('Root element #root not found');
  }
  const app = <StrictMode>{page}</StrictMode>;
  if (import.meta.env.DEV) {
    createRoot(root).render(app);
  } else {
    hydrateRoot(root, app);
  }
}
