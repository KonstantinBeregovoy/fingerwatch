import type { BehaviorResult as Result } from '../../../worker/src/behavior/behaviorApi';
import { toPercent } from '../behavior/toPercent';
import { Callout } from '../ds-candidates/Callout';
import { Meter } from '../ds-candidates/Meter';
import styles from './BehaviorResult.module.css';

/** How similar the last try is to the saved ones. */
export function BehaviorResult({ result }: { result: Result }) {
  const { own, others } = result;
  return (
    <div className={styles.result}>
      {own === null ? (
        <p className={styles.text}>
          There is no earlier try of yours to compare with. Do the test again.
        </p>
      ) : (
        <Meter label="Your most similar earlier try" percent={toPercent(own)} />
      )}
      {others === null ? (
        <p className={styles.text}>There are no tries of other visitors yet.</p>
      ) : (
        <Meter
          label="The most similar other visitor"
          percent={toPercent(others)}
        />
      )}
      <Callout title="How to read it">
        <p>
          If your own tries are closer to each other than to other visitors, a
          site could recognize you by your movements. It is a guess, not a
          proof: this demo is simple, and among many visitors there is always
          somebody similar. Try again with another keyboard or mouse, or let a
          friend try.
        </p>
      </Callout>
    </div>
  );
}
