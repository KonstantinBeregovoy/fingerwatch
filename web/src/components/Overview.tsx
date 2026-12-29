import type { OverviewRow } from '../all/getOverview';
import { Callout } from '../ds-candidates/Callout';
import { DataTable } from '../ds-candidates/DataTable';
import type { DataTableColumn } from '../ds-candidates/DataTable';
import styles from './Overview.module.css';

const COLUMNS: readonly DataTableColumn<OverviewRow>[] = [
  {
    id: 'check',
    header: 'Check',
    cell: ({ check }) => check,
    rowHeader: true,
  },
  { id: 'result', header: 'Result', cell: ({ result }) => result },
];

interface OverviewProps {
  /** Absent if the browser did not let the page compute it. */
  nickname?: string;
  rows: readonly OverviewRow[];
}

/** The nickname and one line about every check. */
export function Overview({ nickname, rows }: OverviewProps) {
  return (
    <div className={styles.overview}>
      {nickname && (
        <div>
          <p className={`text-meta ${styles.label}`}>Your nickname</p>
          <p className={`text-facts ${styles.nickname}`}>{nickname}</p>
          <p className={styles.note}>
            It is the same as on the Browser tab. Only the browser signals are
            in it: your IP address and your typing change too often.
          </p>
        </div>
      )}
      <DataTable
        caption="All checks"
        columns={COLUMNS}
        rows={rows}
        getRowKey={({ check }) => check}
      />
      <Callout title="Why together">
        <p>
          Every check has a gap. A VPN changes your IP address, but not your
          browser. Deleting site data removes a saved ID, but not your typing
          rhythm. If one of them still matches, a site can link your visits. The
          other tabs show each check in detail.
        </p>
      </Callout>
    </div>
  );
}
