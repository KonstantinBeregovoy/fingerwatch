import { BrowserConclusion } from '../content/BrowserConclusion';
import { CompareCallout } from '../content/CompareCallout';
import { NicknameNote } from '../content/NicknameNote';
import { DataTable } from '../ds-candidates/DataTable';
import type { DataTableColumn } from '../ds-candidates/DataTable';
import type { Fingerprint } from '../signals/collectSignals';
import { getSignalChange, groupSignals } from '../signals/compareSignals';
import type { SignalChange } from '../signals/compareSignals';
import { formatValue } from '../signals/formatValue';
import type { LastCheck } from '../signals/lastCheck';
import type { SignalResult } from '../signals/signal';
import styles from './FingerprintResult.module.css';

const COLUMNS: readonly DataTableColumn<SignalResult>[] = [
  {
    id: 'signal',
    header: 'Signal',
    cell: ({ label }) => label,
    rowHeader: true,
  },
  {
    id: 'value',
    header: 'Value',
    cell: ({ value }) => formatValue(value),
    truncate: true,
  },
  {
    id: 'hash',
    header: 'Hash',
    cell: ({ hash }) => hash,
    mono: true,
    truncate: true,
  },
];

const CHANGES: Readonly<Record<SignalChange, string>> = {
  same: 'Same',
  changed: 'Changed',
  appeared: 'Not available before',
  unavailable: 'Not available',
};

function getColumns(
  lastCheck?: LastCheck,
): readonly DataTableColumn<SignalResult>[] {
  if (!lastCheck) {
    return COLUMNS;
  }
  const [signal, ...others] = COLUMNS;
  return [
    signal,
    {
      id: 'change',
      header: 'Since last check',
      cell: (result) => CHANGES[getSignalChange(result, lastCheck)],
    },
    ...others,
  ];
}

interface FingerprintResultProps {
  fingerprint: Fingerprint;
  /** The check before this one in the same tab. */
  lastCheck?: LastCheck;
  /** This check is kept for the next one. */
  isSaved: boolean;
}

/** Nickname of the visitor, what it means and the table of signals behind it. */
export function FingerprintResult({
  fingerprint,
  lastCheck,
  isSaved,
}: FingerprintResultProps) {
  return (
    <div className={styles.result}>
      <div>
        <p className={`text-meta ${styles.label}`}>Your nickname</p>
        <p className={`text-facts ${styles.nickname}`}>
          {fingerprint.nickname}
        </p>
        <p className={`text-code ${styles.hash}`}>{fingerprint.hash}</p>
      </div>
      <BrowserConclusion
        signals={groupSignals(fingerprint.results, lastCheck)}
        isRepeated={lastCheck !== undefined}
        isSaved={isSaved}
      />
      <DataTable
        caption="Signals"
        columns={getColumns(lastCheck)}
        rows={fingerprint.results}
        getRowKey={({ id }) => id}
      />
      <CompareCallout />
      <NicknameNote />
    </div>
  );
}
