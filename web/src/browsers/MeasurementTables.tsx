import { DataTable, type DataTableColumn } from '../ds-candidates/DataTable';
import styles from './MeasurementTables.module.css';
import type {
  BrowserResult,
  Measurement,
  ProtectedSignal,
  WindowResult,
} from './measurements';

const NAMES: Readonly<Record<ProtectedSignal, string>> = {
  canvas: 'Canvas',
  audio: 'Audio',
  screen: 'Screen',
};

const BROWSER: DataTableColumn<BrowserResult> = {
  id: 'browser',
  header: 'Browser',
  cell: ({ name, version }) => `${name} ${version}`,
  rowHeader: true,
};

const getCountColumns = (
  signalCount: number,
): readonly DataTableColumn<BrowserResult>[] => [
  BROWSER,
  {
    id: 'normal',
    header: 'Normal window',
    cell: (row) => `${row.normal.canTrack} of ${signalCount}`,
  },
  {
    id: 'private',
    header: 'Private window',
    cell: (row) => `${row.private.canTrack} of ${signalCount}`,
  },
  {
    id: 'nickname',
    header: 'Same nickname in both',
    cell: ({ hasSameNickname }) => (hasSameNickname ? 'Yes' : 'No'),
  },
];

const PROTECTION_COLUMNS: readonly DataTableColumn<BrowserResult>[] = [
  BROWSER,
  {
    id: 'normal',
    header: 'Normal window',
    cell: (row) => getProtection(row.normal),
  },
  {
    id: 'private',
    header: 'Private window',
    cell: (row) => getProtection(row.private),
  },
  {
    id: 'gpc',
    header: 'Asks not to sell your data',
    cell: getAsking,
  },
];

export function MeasurementTables({
  measurement: { browsers, device, notes, signalCount },
}: {
  measurement: Measurement;
}) {
  return (
    <div className={styles.tables}>
      <DataTable
        caption="Signals that can be used to track you"
        columns={getCountColumns(signalCount)}
        rows={browsers}
        getRowKey={({ name }) => name}
      />
      <DataTable
        caption="Protection that the site could see"
        columns={PROTECTION_COLUMNS}
        rows={browsers}
        getRowKey={({ name }) => name}
      />
      <div className="prose">
        <h3>What the private window changed</h3>
        <ul>
          {browsers.map(({ name, difference }) => (
            <li key={name}>
              <strong>{name}.</strong> {difference}
            </li>
          ))}
        </ul>
        <p>Measured on {device}.</p>
        {notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
    </div>
  );
}

function getProtection({ protectedSignals }: WindowResult): string {
  return protectedSignals.map((id) => NAMES[id]).join(', ') || 'None';
}

function getAsking({ normal, private: inPrivate }: BrowserResult): string {
  if (normal.asksNotToSell && inPrivate.asksNotToSell) {
    return 'In both windows';
  }
  if (inPrivate.asksNotToSell) {
    return 'Only in private';
  }
  return normal.asksNotToSell ? 'Only in normal' : 'No';
}
