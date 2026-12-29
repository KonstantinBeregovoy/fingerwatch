import { Button } from 'bereg-ds/react';
import { useState } from 'react';
import { CheckTab } from '../components/CheckTab';
import { ConsentDialog } from '../components/ConsentDialog';
import { SupercookiesResult } from '../components/SupercookiesResult';
import { SupercookiesConsent } from '../content/SupercookiesConsent';
import { SupercookieStorages } from '../content/SupercookieStorages';
import { Callout } from '../ds-candidates/Callout';
import type { StorageResult } from '../supercookies/checkStorages';
import { getSummary } from '../supercookies/getSummary';
import { checkAllStorages, clearAllStorages } from '../supercookies/storages';
import styles from './SupercookiesTab.module.css';

type Outcome =
  | { type: 'checked'; results: StorageResult[] }
  | { type: 'failed' }
  | { type: 'cleared'; failed: string[] };

interface SupercookiesTabProps {
  /** The consent on the Check all tab is over too. */
  onDelete: () => void;
}

export function SupercookiesTab({ onDelete }: SupercookiesTabProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>();

  async function run() {
    setIsRunning(true);
    try {
      const results = await checkAllStorages();
      setOutcome({ type: 'checked', results });
    } catch {
      // A blocked storage is only "Not available". This is for the new ID,
      // for example on a page opened without HTTPS.
      setOutcome({ type: 'failed' });
    } finally {
      setIsRunning(false);
    }
  }

  async function clear() {
    setIsClearing(true);
    onDelete();
    const failed = await clearAllStorages();
    setOutcome({ type: 'cleared', failed });
    // The next check saves an ID again, so it asks again.
    setHasConsent(false);
    setIsClearing(false);
  }

  function handleRun() {
    if (isClearing) {
      return;
    }
    if (hasConsent) {
      void run();
    } else {
      setIsAsking(true);
    }
  }

  return (
    <div className={styles.tab}>
      <CheckTab
        title="Supercookies"
        description="A site can hide an ID in other places than cookies. This check saves a random ID in four of them and shows which ones bring it back. Run it at least twice: the first check saves the ID, the next one shows which places remember you. It asks you first, and you can delete everything afterwards."
        onRun={handleRun}
        isRunning={isRunning}
        isBlocked={isClearing}
        actions={
          // aria-disabled, not disabled: the button keeps focus.
          <Button
            variant="secondary"
            aria-disabled={isRunning || isClearing}
            onClick={() => {
              if (!isRunning && !isClearing) {
                void clear();
              }
            }}
          >
            Clear all
          </Button>
        }
        doneMessage={outcome && getDoneMessage(outcome)}
      >
        {outcome && <OutcomeView outcome={outcome} />}
      </CheckTab>
      <SupercookieStorages />
      <ConsentDialog
        open={isAsking}
        title="Save an ID in your browser?"
        onAgree={() => {
          setIsAsking(false);
          setHasConsent(true);
          void run();
        }}
        onDecline={() => setIsAsking(false)}
      >
        <SupercookiesConsent />
        <p>
          After the check you can delete the ID with the “Clear all” button.
        </p>
      </ConsentDialog>
    </div>
  );
}

function getDoneMessage(outcome: Outcome): string {
  switch (outcome.type) {
    case 'checked':
      return `Check complete. Remembered you: ${getSummary(outcome.results)}.`;
    case 'failed':
      return 'The check could not finish.';
    case 'cleared':
      return outcome.failed.length > 0
        ? 'Some storages could not be cleared.'
        : 'Everything is cleared.';
  }
}

function OutcomeView({ outcome }: { outcome: Outcome }) {
  if (outcome.type === 'checked') {
    return <SupercookiesResult results={outcome.results} />;
  }
  if (outcome.type === 'failed') {
    return (
      <Callout title="The check could not finish">
        <p>Your browser did not let this page create an ID.</p>
      </Callout>
    );
  }
  if (outcome.failed.length > 0) {
    return (
      <Callout title="Some storages could not be cleared">
        <p>
          {outcome.failed.join(', ')}: try again. Or delete both the site data
          and the cached files in the browser settings.
        </p>
      </Callout>
    );
  }
  return (
    <Callout title="Everything is cleared">
      <p>
        The ID is deleted from all four storages. The next check will not
        remember you.
      </p>
    </Callout>
  );
}
