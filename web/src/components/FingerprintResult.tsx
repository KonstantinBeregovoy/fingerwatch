import { CompareCallout } from '../content/CompareCallout';
import { NicknameNote } from '../content/NicknameNote';
import { DataTable } from '../ds-candidates/DataTable';
import type { DataTableColumn } from '../ds-candidates/DataTable';
import type { Fingerprint } from '../signals/collectSignals';
import { formatValue } from '../signals/formatValue';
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

/** Nickname of the visitor and the table of signals behind it. */
export function FingerprintResult({
  fingerprint,
}: {
  fingerprint: Fingerprint;
}) {
  return (
    <div className={styles.result}>
      <div>
        <p className={`text-meta ${styles.label}`}>Your nickname</p>
        <p className={`text-facts ${styles.nickname}`}>
          {fingerprint.nickname}
        </p>
        <p className={`text-code ${styles.hash}`}>{fingerprint.hash}</p>
      </div>
      <DataTable
        caption="Signals"
        columns={COLUMNS}
        rows={fingerprint.results}
        getRowKey={({ id }) => id}
      />
      <CompareCallout />
      <NicknameNote />
    </div>
  );
}
