import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { BrowsersPage } from './browsers/BrowsersPage';
import { MEASUREMENTS } from './browsers/measurements';
import { QUESTIONS } from './content/questions';

/** The page before any script runs. The same tree as in main.tsx. */
export function renderApp(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

/** The same for browsers/index.html. */
export function renderBrowsersPage(): string {
  return renderToString(
    <StrictMode>
      <BrowsersPage measurements={MEASUREMENTS} />
    </StrictMode>,
  );
}

/** Structured data of the questions: https://schema.org/FAQPage */
export function renderFaqData(): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: QUESTIONS.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  // "<" could close the script element.
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}
