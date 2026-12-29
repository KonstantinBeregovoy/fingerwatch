import { Button } from 'bereg-ds/react';
import { useId, useState } from 'react';
import { getOverview } from '../all/getOverview';
import type { BehaviorState } from '../all/getOverview';
import { runChecks } from '../all/runChecks';
import type { CheckResults } from '../all/runChecks';
import { useOwnTries } from '../behavior/useOwnTries';
import { BehaviorFailed } from '../components/BehaviorFailed';
import { BehaviorResult } from '../components/BehaviorResult';
import { BehaviorTest } from '../components/BehaviorTest';
import { CheckTab } from '../components/CheckTab';
import { ConsentDialog } from '../components/ConsentDialog';
import { Overview } from '../components/Overview';
import { AllConsent } from '../content/AllConsent';
import { Callout } from '../ds-candidates/Callout';
import { Loading } from '../ds-candidates/Loading';
import { clearAllStorages } from '../supercookies/storages';
import styles from './AllTab.module.css';

type Outcome =
  | { type: 'checked'; results: CheckResults }
  | { type: 'deleted'; failed: string[] };

interface AllTabProps {
  /** The consent on the other tabs is over too. */
  onDelete: () => void;
}

export function AllTab({ onDelete }: AllTabProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [busy, setBusy] = useState<'checking' | 'comparing' | 'deleting'>();
  const [outcome, setOutcome] = useState<Outcome>();
  const [behavior, setBehavior] = useState<BehaviorState>(null);
  const tries = useOwnTries();
  const behaviorHeadingId = useId();

  async function run() {
    setBusy('checking');
    setBehavior(null);
    setOutcome({ type: 'checked', results: await runChecks() });
    setBusy(undefined);
  }

  async function compare(vector: number[]): Promise<boolean> {
    setBusy('comparing');
    try {
      setBehavior(await tries.compare(vector));
      return true;
    } catch {
      setBehavior('failed');
      return false;
    } finally {
      setBusy(undefined);
    }
  }

  async function deleteAll() {
    setBusy('deleting');
    // First: a check started from now on asks again.
    onDelete();
    const [failed, areTriesDeleted] = await Promise.all([
      clearAllStorages(),
      tries.deleteAll(),
    ]);
    if (!areTriesDeleted) {
      failed.push('Behavior');
    }
    setOutcome({ type: 'deleted', failed });
    setBusy(undefined);
  }

  return (
    <>
      <CheckTab
        title="Check all"
        description="A real tracker does not choose one method, it uses them together. This check runs all the others at once and gives you one summary. It asks you first, and you can delete everything it saves."
        onRun={() => setIsAsking(true)}
        isRunning={busy === 'checking' || busy === 'deleting'}
        isBlocked={busy === 'comparing'}
        actions={
          // aria-disabled, not disabled: the button keeps focus.
          <Button
            variant="secondary"
            aria-disabled={busy !== undefined}
            onClick={() => {
              if (!busy) {
                void deleteAll();
              }
            }}
          >
            Delete my data
          </Button>
        }
        doneMessage={outcome && getDoneMessage(outcome)}
      >
        {outcome?.type === 'deleted' ? (
          <DeletedView failed={outcome.failed} />
        ) : (
          outcome && (
            <div className={styles.result}>
              <Overview
                nickname={outcome.results.browser?.nickname}
                rows={getOverview(outcome.results, behavior)}
              />
              <section
                aria-labelledby={behaviorHeadingId}
                className={styles.behavior}
              >
                <h4 id={behaviorHeadingId} className={styles.heading}>
                  One check needs you: Behavior
                </h4>
                <p className={styles.text}>
                  Type the phrase and scroll the box. “Compare” sends the rhythm
                  to our server and saves it there. You can also skip it.
                </p>
                <BehaviorTest
                  isRunning={busy === 'comparing'}
                  onFinish={compare}
                />
                <div>
                  <Loading
                    active={busy === 'comparing'}
                    doneMessage={getBehaviorMessage(behavior)}
                  >
                    computing…
                  </Loading>
                  {busy !== 'comparing' && <BehaviorView behavior={behavior} />}
                </div>
              </section>
            </div>
          )
        )}
      </CheckTab>
      <ConsentDialog
        open={isAsking}
        title="Run all checks?"
        onAgree={() => {
          setIsAsking(false);
          void run();
        }}
        onDecline={() => setIsAsking(false)}
      >
        <AllConsent />
      </ConsentDialog>
    </>
  );
}

function getDoneMessage(outcome: Outcome): string {
  if (outcome.type === 'deleted') {
    return outcome.failed.length > 0
      ? 'Some data could not be deleted.'
      : 'Your data is deleted.';
  }
  const { browser } = outcome.results;
  const nickname = browser ? ` Your nickname: ${browser.nickname}.` : '';
  return `Checks complete.${nickname} One check needs you: Behavior.`;
}

function getBehaviorMessage(behavior: BehaviorState): string | undefined {
  if (behavior === null) {
    return undefined;
  }
  return behavior === 'failed'
    ? 'The check could not finish.'
    : 'Behavior check complete.';
}

function BehaviorView({ behavior }: { behavior: BehaviorState }) {
  if (behavior === null) {
    return null;
  }
  return behavior === 'failed' ? (
    <BehaviorFailed />
  ) : (
    <BehaviorResult result={behavior} />
  );
}

function DeletedView({ failed }: { failed: string[] }) {
  return failed.length > 0 ? (
    <Callout title="Some data could not be deleted">
      <p>
        {failed.join(', ')}: check your connection and press “Delete my data”
        again. If a storage still fails, delete both the site data and the
        cached files in the browser settings. The server deletes every try after
        14 days anyway.
      </p>
    </Callout>
  ) : (
    <Callout title="Your data is deleted">
      <p>
        The ID is deleted from your browser, and your tries are deleted from the
        database. Its backups disappear within 7 days.
      </p>
    </Callout>
  );
}
