import { useState } from 'react';
import { CheckTab } from '../components/CheckTab';
import { FingerprintResult } from '../components/FingerprintResult';
import { BrowserSignals } from '../content/BrowserSignals';
import { Callout } from '../ds-candidates/Callout';
import { BROWSER_SIGNALS } from '../signals/browserSignals';
import { collectSignals } from '../signals/collectSignals';
import type { Fingerprint } from '../signals/collectSignals';
import styles from './BrowserTab.module.css';

export function BrowserTab() {
  const [isRunning, setIsRunning] = useState(false);
  const [fingerprint, setFingerprint] = useState<Fingerprint>();
  const [hasFailed, setHasFailed] = useState(false);

  async function run() {
    setIsRunning(true);
    setHasFailed(false);
    try {
      setFingerprint(await collectSignals(BROWSER_SIGNALS));
    } catch {
      // A blocked signal is only "unavailable". This is for the hash itself,
      // for example on a page opened without HTTPS.
      setFingerprint(undefined);
      setHasFailed(true);
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <div className={styles.tab}>
      <CheckTab
        title="Browser"
        description="Any site can read small details about your browser and device and combine them into a fingerprint. This check does the same. Everything is computed in your browser: nothing is sent or stored."
        onRun={() => void run()}
        isRunning={isRunning}
        doneMessage={
          hasFailed
            ? 'The check could not finish.'
            : fingerprint &&
              `Check complete. Your nickname: ${fingerprint.nickname}`
        }
      >
        {hasFailed ? (
          <Callout title="The check could not finish">
            <p>Your browser did not let this page compute the fingerprint.</p>
          </Callout>
        ) : (
          fingerprint && <FingerprintResult fingerprint={fingerprint} />
        )}
      </CheckTab>
      <BrowserSignals />
    </div>
  );
}
