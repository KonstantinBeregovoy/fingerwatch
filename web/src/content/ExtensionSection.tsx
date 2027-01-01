import { Section } from 'bereg-ds/react';

const CHROME_STORE_URL =
  'https://chromewebstore.google.com/detail/fingerwatch-fingerprintin/ilecmklgcnnlebpdkkmjakmpjibimbdk';

/** The browser extension of the project and where to get it. */
export function ExtensionSection() {
  return (
    <Section id="extension-heading" title="See it on other websites">
      <div className="prose">
        <p>
          This page shows what your browser gives away here. Fingerwatch, my
          free extension for Chrome, warns you when another website tries to
          fingerprint your browser.
        </p>
        <p>
          It blocks nothing, and all data stays in your browser. See its{' '}
          <a href="/fingerwatch/privacy/">privacy policy</a>.
        </p>
      </div>
      <p>
        <a className="btn btn-primary" href={CHROME_STORE_URL}>
          Get Fingerwatch for Chrome
        </a>
      </p>
    </Section>
  );
}
