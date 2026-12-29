// кандидат в Bereg DS
import { cx } from 'bereg-ds/react';
import type { ReactNode } from 'react';
import './DataTable.css';

export interface DataTableColumn<Row> {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** The cell names its row: rendered as <th scope="row">. */
  rowHeader?: boolean;
  /** Mono font, for hashes and raw values. */
  mono?: boolean;
  /** Cuts a long value to one line. The full text stays in the DOM and, for strings, in the tooltip. */
  truncate?: boolean;
}

interface DataTableProps<Row> {
  caption: ReactNode;
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  getRowKey: (row: Row) => string;
  className?: string;
}

/** Table of values with mono and truncated columns. */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowKey,
  className,
}: DataTableProps<Row>) {
  return (
    <table className={cx('data-table', className)}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.id}
              scope="col"
              className={cx(column.truncate && 'data-table-truncate')}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={getRowKey(row)}>
            {columns.map((column) => {
              const content = column.cell(row);
              const cellProps = {
                className: cx(
                  column.mono && 'data-table-mono',
                  column.truncate && 'data-table-truncate',
                ),
                title:
                  column.truncate && typeof content === 'string'
                    ? content
                    : undefined,
              };
              return column.rowHeader ? (
                <th key={column.id} scope="row" {...cellProps}>
                  {content}
                </th>
              ) : (
                <td key={column.id} {...cellProps}>
                  {content}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
