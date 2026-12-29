import { BrowserConclusion } from '../content/BrowserConclusion';
import { CompareCallout } from '../content/CompareCallout';
import { NicknameNote } from '../content/NicknameNote';
import { SpoofingConclusion } from '../content/SpoofingConclusion';
import { DataTable } from '../ds-candidates/DataTable';
import type { DataTableColumn } from '../ds-candidates/DataTable';
import { isInNickname } from '../signals/collectSignals';
import type { Fingerprint } from '../signals/collectSignals';
import { getSignalChange, groupSignals } from '../signals/compareSignals';
import type { SignalChange } from '../signals/compareSignals';
import { formatValue } from '../signals/formatValue';
import { getTracking, groupByTracking } from '../signals/groupByTracking';
import type { Tracking } from '../signals/groupByTracking';
import type { LastCheck } from '../signals/lastCheck';
import type { SignalResult } from '../signals/signal';
import type { Spoofing } from '../spoofing/findSpoofing';
import styles from './FingerprintResult.module.css';

const SIGNAL_COLUMN: DataTableColumn<SignalResult> = {
  id: 'signal',
  header: 'Signal',
  cell: ({ label }) => label,
  rowHeader: true,
};

const VALUE_COLUMNS: readonly DataTableColumn<SignalResult>[] = [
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

const TRACKING: Readonly<Record<Tracking, string>> = {
  trackable: 'Can track you',
  protected: 'Browser protects you',
  unavailable: 'Not available',
  notCounted: 'Not counted',
};

const CHANGES: Readonly<Record<SignalChange, string>> = {
  same: 'Same',
  changed: 'Changed',
  appeared: 'Not available before',
  unavailable: 'Not available',
};

function getColumns(
  protectedIds: ReadonlySet<string>,
  lastCheck?: LastCheck,
): readonly DataTableColumn<SignalResult>[] {
  const columns = [
    SIGNAL_COLUMN,
    {
      id: 'tracking',
      header: 'Tracking',
      cell: (result: SignalResult) =>
        TRACKING[getTracking(result, protectedIds)],
    },
  ];
  if (lastCheck) {
    columns.push({
      id: 'change',
      header: 'Since last check',
      cell: (result) => CHANGES[getSignalChange(result, lastCheck)],
    });
  }
  return [...columns, ...VALUE_COLUMNS];
}

interface FingerprintResultProps {
  fingerprint: Fingerprint;
  /** Signals that the browser visibly changes. */
  protectedIds: ReadonlySet<string>;
  /** Traces of changed values, not a part of the fingerprint. */
  spoofing: Spoofing;
  /** The check before this one in the same tab. */
  lastCheck?: LastCheck;
  /** This check is kept for the next one. */
  isSaved: boolean;
}

/** Nickname of the visitor, what it means and the table of signals behind it. */
export function FingerprintResult({
  fingerprint,
  protectedIds,
  spoofing,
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
        tracking={groupByTracking(fingerprint.results, protectedIds)}
        changes={
          lastCheck &&
          groupSignals(
            fingerprint.results.filter(({ id }) => isInNickname(id)),
            lastCheck,
          )
        }
        isSaved={isSaved}
      />
      <SpoofingConclusion spoofing={spoofing} noisyIds={protectedIds} />
      <DataTable
        caption="Signals"
        columns={getColumns(protectedIds, lastCheck)}
        rows={fingerprint.results}
        getRowKey={({ id }) => id}
      />
      <CompareCallout />
      <NicknameNote />
    </div>
  );
}
