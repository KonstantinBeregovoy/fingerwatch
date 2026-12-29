// кандидат в Bereg DS
import { cx } from 'bereg-ds/react';
import type { ReactNode } from 'react';
import './Loading.css';

interface LoadingProps {
  active: boolean;
  /** Visible text, also read by screen readers, for example "computing…". */
  children: ReactNode;
  /** Read by screen readers while not active, for example "Done". Not visible. */
  doneMessage?: string;
  className?: string;
}

/**
 * Loading state. Keep it mounted and switch `active`: screen readers announce
 * the text only when it appears inside a status region that already exists.
 */
export function Loading({
  active,
  children,
  doneMessage,
  className,
}: LoadingProps) {
  return (
    <div role="status" className={cx('loading', className)}>
      {active ? (
        <span className="loading-content">
          <span className="loading-spinner" aria-hidden="true" />
          {children}
        </span>
      ) : (
        doneMessage && <span className="visually-hidden">{doneMessage}</span>
      )}
    </div>
  );
}
