import { useState } from 'react';
import { CheckTab } from '../components/CheckTab';
import { FingerprintResult } from '../components/FingerprintResult';
import { BrowserSignals } from '../content/BrowserSignals';
import { Callout } from '../ds-candidates/Callout';
import { BROWSER_SIGNALS } from '../signals/browserSignals';
import { collectSignals } from '../signals/collectSignals';
import type { Fingerprint } from '../signals/collectSignals';
import { findProtected } from '../signals/findProtected';
import { loadLastCheck, saveLastCheck } from '../signals/lastCheck';
import type { LastCheck } from '../signals/lastCheck';
import { findSpoofing } from '../spoofing/findSpoofing';
import type { Spoofing } from '../spoofing/findSpoofing';
import styles from './BrowserTab.module.css';

interface Outcome {
  fingerprint: Fingerprint;
  protectedIds: ReadonlySet<string>;
  spoofing: Spoofing;
  lastCheck?: LastCheck;
  isSaved: boolean;
}

export function BrowserTab() {
  const [isRunning, setIsRunning] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>();
  const [hasFailed, setHasFailed] = useState(false);

  async function run() {
    setIsRunning(true);
    setHasFailed(false);
    try {
      const fingerprint = await collectSignals(BROWSER_SIGNALS);
      const protectedIds = await findProtected(fingerprint.results);
      const spoofing = await findSpoofing();
      const lastCheck = loadLastCheck();
      const isSaved = saveLastCheck(fingerprint.results);
      setOutcome({
        fingerprint,
        protectedIds,
        spoofing,
        lastCheck,
        isSaved,
      });
    } catch {
      // A blocked signal is only "unavailable". This is for the hash itself,
      // for example on a page opened without HTTPS.
      setOutcome(undefined);
      setHasFailed(true);
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <div className={styles.tab}>
      <CheckTab
        title="Browser"
        description="Any site can read small details about your browser and device and combine them into a fingerprint. This check does the same. Everything is computed in your browser and nothing is sent. To compare your next check, this tab keeps the hashes until you close it."
        onRun={() => void run()}
        isRunning={isRunning}
        doneMessage={
          hasFailed
            ? 'The check could not finish.'
            : outcome &&
              `Check complete. Your nickname: ${outcome.fingerprint.nickname}`
        }
      >
        {hasFailed ? (
          <Callout title="The check could not finish">
            <p>Your browser did not let this page compute the fingerprint.</p>
          </Callout>
        ) : (
          outcome && <FingerprintResult {...outcome} />
        )}
      </CheckTab>
      <BrowserSignals />
    </div>
  );
}
