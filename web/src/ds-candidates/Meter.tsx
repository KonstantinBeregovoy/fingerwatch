// кандидат в Bereg DS
import { cx } from 'bereg-ds/react';
import { useId } from 'react';
import type { ReactNode } from 'react';
import './Meter.css';

interface MeterProps {
  label: ReactNode;
  /** From 0 to 100. */
  percent: number;
  className?: string;
}

/** A measured value on a scale from 0 to 100%. Not for progress. */
export function Meter({ label, percent, className }: MeterProps) {
  const labelId = useId();

  return (
    <div className={cx('meter', className)}>
      <div className="meter-text">
        <span id={labelId}>{label}</span>
        <span className="meter-value" aria-hidden="true">
          {percent}%
        </span>
      </div>
      <div
        role="meter"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}%`}
        className="meter-track"
      >
        <div className="meter-bar" style={{ inlineSize: `${percent}%` }} />
      </div>
    </div>
  );
}
