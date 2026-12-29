import { Callout } from '../ds-candidates/Callout';
import { DataTable } from '../ds-candidates/DataTable';
import type { DataTableColumn } from '../ds-candidates/DataTable';
import type { StorageResult } from '../supercookies/checkStorages';
import { getSummary } from '../supercookies/getSummary';
import styles from './SupercookiesResult.module.css';

const COLUMNS: readonly DataTableColumn<StorageResult>[] = [
  {
    id: 'storage',
    header: 'Storage',
    cell: ({ label }) => label,
    rowHeader: true,
  },
  { id: 'result', header: 'Result', cell: getStatus },
  {
    id: 'value',
    header: 'ID',
    cell: ({ stored }) => stored?.value ?? '',
    mono: true,
    truncate: true,
  },
];

function getStatus({ stored }: StorageResult): string {
  if (!stored) {
    return 'Not available';
  }
  return stored.isReturned ? 'Remembered you' : 'Was empty, ID saved now';
}

/** Which storages have brought the ID back. */
export function SupercookiesResult({
  results,
}: {
  results: readonly StorageResult[];
}) {
  return (
    <div className={styles.result}>
      <div>
        <p className={`text-meta ${styles.label}`}>Remembered you</p>
        <p className={`text-facts ${styles.summary}`}>{getSummary(results)}</p>
      </div>
      <DataTable
        caption="Storages"
        columns={COLUMNS}
        rows={results}
        getRowKey={({ id }) => id}
      />
      <Callout title="Compare it yourself">
        <p>
          Reload the page and run the check again: the storages remember you.
          Then delete only cookies and site data in the browser settings, or
          only the cached files, and run it once more. If one storage still has
          the ID, the page puts it back into localStorage, IndexedDB and the
          Cache API.
        </p>
      </Callout>
    </div>
  );
}
