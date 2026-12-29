import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { NetworkConclusion } from '../content/NetworkConclusion';
import { Callout } from '../ds-candidates/Callout';
import { DataTable } from '../ds-candidates/DataTable';
import type { DataTableColumn } from '../ds-candidates/DataTable';
import {
  getChangedNames,
  getConnectionRows,
  getHeaderRows,
} from '../network/networkRows';
import type { NetworkRow } from '../network/networkRows';
import styles from './NetworkResult.module.css';

function getColumns(header: string): readonly DataTableColumn<NetworkRow>[] {
  return [
    { id: 'name', header, cell: ({ name }) => name, rowHeader: true },
    { id: 'value', header: 'Value', cell: ({ value }) => value, mono: true },
  ];
}

const CONNECTION_COLUMNS = getColumns('Detail');
const HEADER_COLUMNS = getColumns('Header');

interface NetworkResultProps {
  info: NetworkInfo;
  /** The check before this one, until the page is reloaded. */
  lastInfo?: NetworkInfo;
}

/** What the server saw in the request of the visitor. */
export function NetworkResult({ info, lastInfo }: NetworkResultProps) {
  return (
    <div className={styles.result}>
      <NetworkConclusion
        info={info}
        changed={lastInfo && getChangedNames(info, lastInfo)}
      />
      <DataTable
        caption="Connection"
        columns={CONNECTION_COLUMNS}
        rows={getConnectionRows(info)}
        getRowKey={({ name }) => name}
      />
      <DataTable
        caption="Headers from your browser"
        columns={HEADER_COLUMNS}
        rows={getHeaderRows(info)}
        getRowKey={({ name }) => name}
      />
      <Callout title="Nothing is saved">
        <p>
          The server sent these values back to this page and did not store them.
          The page remembers your last check only until you reload or close it.
        </p>
      </Callout>
    </div>
  );
}
