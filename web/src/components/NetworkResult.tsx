import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { Callout } from '../ds-candidates/Callout';
import { DataTable } from '../ds-candidates/DataTable';
import type { DataTableColumn } from '../ds-candidates/DataTable';
import styles from './NetworkResult.module.css';

interface Row {
  name: string;
  value: string;
}

function getColumns(header: string): readonly DataTableColumn<Row>[] {
  return [
    { id: 'name', header, cell: ({ name }) => name, rowHeader: true },
    { id: 'value', header: 'Value', cell: ({ value }) => value, mono: true },
  ];
}

const CONNECTION_COLUMNS = getColumns('Detail');
const HEADER_COLUMNS = getColumns('Header');

/** What the server saw in the request of the visitor. */
export function NetworkResult({ info }: { info: NetworkInfo }) {
  const connection: Row[] = [
    { name: 'IP address', value: info.ip ?? 'unknown' },
    {
      name: 'Country',
      value:
        info.country === 'T1'
          ? 'Tor network (T1)'
          : (info.country ?? 'unknown'),
    },
    { name: 'Network (ASN)', value: info.asn?.toString() ?? 'unknown' },
    { name: 'HTTP protocol', value: info.httpProtocol ?? 'unknown' },
    { name: 'TLS version', value: info.tlsVersion ?? 'unknown' },
    { name: 'TLS cipher', value: info.tlsCipher ?? 'unknown' },
  ];

  return (
    <div className={styles.result}>
      <DataTable
        caption="Connection"
        columns={CONNECTION_COLUMNS}
        rows={connection}
        getRowKey={({ name }) => name}
      />
      <DataTable
        caption="Headers from your browser"
        columns={HEADER_COLUMNS}
        rows={info.headers.map(([name, value]) => ({ name, value }))}
        getRowKey={({ name }) => name}
      />
      <Callout title="Nothing is saved">
        <p>
          The server sent these values back to this page and did not store them.
        </p>
      </Callout>
    </div>
  );
}
