import { Button } from 'bereg-ds/react';
import { useState } from 'react';
import type { BehaviorResult as Result } from '../../../worker/src/behavior/behaviorApi';
import { toPercent } from '../behavior/toPercent';
import { useOwnTries } from '../behavior/useOwnTries';
import { BehaviorFailed } from '../components/BehaviorFailed';
import { BehaviorResult } from '../components/BehaviorResult';
import { BehaviorTest } from '../components/BehaviorTest';
import { CheckTab } from '../components/CheckTab';
import { ConsentDialog } from '../components/ConsentDialog';
import { BehaviorConsent } from '../content/BehaviorConsent';
import { BehaviorSignals } from '../content/BehaviorSignals';
import { Callout } from '../ds-candidates/Callout';
import styles from './BehaviorTab.module.css';

type Outcome =
  | { type: 'compared'; result: Result }
  | { type: 'failed' }
  | { type: 'deleted'; hasFailed: boolean };

interface BehaviorTabProps {
  /** The consent on the Check all tab is over too. */
  onDelete: () => void;
}

export function BehaviorTab({ onDelete }: BehaviorTabProps) {
  const [isAsking, setIsAsking] = useState(false);
  /** Number of the test. 0: there is no consent, so no test either. */
  const [round, setRound] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const tries = useOwnTries();
  const [outcome, setOutcome] = useState<Outcome>();

  async function compare(vector: number[]): Promise<boolean> {
    setIsRunning(true);
    try {
      const result = await tries.compare(vector);
      setOutcome({ type: 'compared', result });
      return true;
    } catch {
      setOutcome({ type: 'failed' });
      return false;
    } finally {
      setIsRunning(false);
    }
  }

  async function deleteAll() {
    setIsRunning(true);
    onDelete();
    const isDeleted = await tries.deleteAll();
    setOutcome({ type: 'deleted', hasFailed: !isDeleted });
    // The next test saves data again, so it asks again.
    setRound(0);
    setIsRunning(false);
  }

  return (
    <div className={styles.tab}>
      <CheckTab
        title="Behavior"
        description="You can be recognized by how you type, move the mouse and scroll. This check measures it, saves the numbers on our server and compares them with earlier tries: yours and those of other visitors. It asks you first, and you can delete your data."
        onRun={() => {
          if (round === 0) {
            setIsAsking(true);
          } else {
            setRound(round + 1);
          }
        }}
        isRunning={isRunning}
        actions={
          // aria-disabled, not disabled: the button keeps focus.
          <Button
            variant="secondary"
            aria-disabled={isRunning || !tries.hasTries}
            onClick={() => {
              if (!isRunning && tries.hasTries) {
                void deleteAll();
              }
            }}
          >
            Delete my data
          </Button>
        }
        test={
          round > 0 && (
            <BehaviorTest
              key={round}
              isRunning={isRunning}
              focusOnMount
              onFinish={compare}
            />
          )
        }
        doneMessage={outcome && getDoneMessage(outcome)}
      >
        {outcome && <OutcomeView outcome={outcome} />}
      </CheckTab>
      <BehaviorSignals />
      <ConsentDialog
        open={isAsking}
        title="Save how you type and move?"
        onAgree={() => {
          setIsAsking(false);
          setRound(1);
        }}
        onDecline={() => setIsAsking(false)}
      >
        <BehaviorConsent />
      </ConsentDialog>
    </div>
  );
}

function getDoneMessage(outcome: Outcome): string {
  switch (outcome.type) {
    case 'compared': {
      const { own } = outcome.result;
      return own === null
        ? 'Check complete. Your try is saved.'
        : `Check complete. ${toPercent(own)}% similar to your earlier try.`;
    }
    case 'failed':
      return 'The check could not finish.';
    case 'deleted':
      return outcome.hasFailed
        ? 'Some data could not be deleted.'
        : 'Your data is deleted.';
  }
}

function OutcomeView({ outcome }: { outcome: Outcome }) {
  if (outcome.type === 'compared') {
    return <BehaviorResult result={outcome.result} />;
  }
  if (outcome.type === 'failed') {
    return <BehaviorFailed />;
  }
  return outcome.hasFailed ? (
    <Callout title="Some data could not be deleted">
      <p>
        Check your connection and press “Delete my data” again. The server
        deletes every record after 14 days anyway.
      </p>
    </Callout>
  ) : (
    <Callout title="Your data is deleted">
      <p>
        Your tries are deleted from the database and are not compared any more.
        Its backups disappear within 7 days.
      </p>
    </Callout>
  );
}
