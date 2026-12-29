import { Button } from 'bereg-ds/react';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { Loading } from '../ds-candidates/Loading';
import styles from './CheckTab.module.css';

interface CheckTabProps {
  title: string;
  description: ReactNode;
  onRun: () => void;
  isRunning: boolean;
  /** Something else is going on, so the check cannot start now. */
  isBlocked?: boolean;
  /** More buttons next to "Run check". */
  actions?: ReactNode;
  /** What the visitor has to do before the result. */
  test?: ReactNode;
  /** Read by screen readers when the check has finished. */
  doneMessage?: string;
  /** Result of the last run. Empty until the check has finished. */
  children?: ReactNode;
}

/** Template of a tab: what the check does, the run button and the result. */
export function CheckTab({
  title,
  description,
  onRun,
  isRunning,
  isBlocked = false,
  actions,
  test,
  doneMessage,
  children,
}: CheckTabProps) {
  const resultHeadingId = useId();

  return (
    <div className={styles.tab}>
      <div>
        <h2 className={styles.title}>{title}</h2>
        <p className={`text-lede ${styles.description}`}>{description}</p>
      </div>
      <div className={styles.actions}>
        {/* aria-disabled, not disabled: the button keeps focus while the check runs. */}
        <Button
          aria-disabled={isRunning || isBlocked}
          onClick={() => {
            if (!isRunning && !isBlocked) {
              onRun();
            }
          }}
        >
          Run check
        </Button>
        {actions}
      </div>
      {test}
      <section aria-labelledby={resultHeadingId}>
        <h3 id={resultHeadingId} className={styles.resultHeading}>
          Result
        </h3>
        <Loading active={isRunning} doneMessage={doneMessage}>
          computing…
        </Loading>
        {!isRunning && (children ?? <p className="muted">No result yet.</p>)}
      </section>
    </div>
  );
}
