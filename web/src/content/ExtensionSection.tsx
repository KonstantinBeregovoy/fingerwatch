import { Section } from 'bereg-ds/react';
import styles from './ExtensionSection.module.css';

const CHROME_STORE_URL =
  'https://chromewebstore.google.com/detail/fingerwatch-fingerprintin/ilecmklgcnnlebpdkkmjakmpjibimbdk';
const FIREFOX_STORE_URL =
  'https://addons.mozilla.org/firefox/addon/fingerwatch-detector/';

/** The browser extension of the project and where to get it. */
export function ExtensionSection() {
  return (
    <Section id="extension-heading" title="See it on other websites">
      <div className="prose">
        <p>
          This page shows what your browser gives away here. Fingerwatch, my
          free extension for Chrome and Firefox, warns you when another website
          tries to fingerprint your browser.
        </p>
        <p>
          It blocks nothing, and all data stays in your browser. See its{' '}
          <a href="/fingerwatch/privacy/">privacy policy</a>.
        </p>
      </div>
      <p className={styles.stores}>
        <a className="btn btn-primary" href={CHROME_STORE_URL}>
          Get Fingerwatch for Chrome
        </a>
        <a className="btn btn-primary" href={FIREFOX_STORE_URL}>
          Get Fingerwatch for Firefox
        </a>
      </p>
    </Section>
  );
}
