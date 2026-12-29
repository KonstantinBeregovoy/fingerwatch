import { useId } from 'react';
import { DataTable } from '../ds-candidates/DataTable';
import type { DataTableColumn } from '../ds-candidates/DataTable';
import { describeSpoofing } from '../spoofing/describeSpoofing';
import type { SpoofingRow } from '../spoofing/describeSpoofing';
import type { Spoofing } from '../spoofing/findSpoofing';
import styles from './SpoofingConclusion.module.css';

const VALUE_COLUMN: DataTableColumn<SpoofingRow> = {
  id: 'value',
  header: 'Value',
  cell: ({ label }) => label,
  rowHeader: true,
};

function getColumns(header: string): readonly DataTableColumn<SpoofingRow>[] {
  return [
    VALUE_COLUMN,
    {
      id: 'reasons',
      header,
      cell: ({ reasons }) => (
        // Without markers, Safari does not announce a list unless it has a role.
        <ul role="list" className={styles.reasons}>
          {reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      ),
    },
  ];
}

const CHANGED_COLUMNS = getColumns('Why we think so');
const REPLACED_COLUMNS = getColumns('What we saw');

interface SpoofingConclusionProps {
  spoofing: Spoofing;
  /** Signals that came back with noise. */
  noisyIds: ReadonlySet<string>;
}

/**
 * Whether something changes the values. A changed value and a function that is
 * not the browser's own are two different results: a script can also only watch
 * the calls and return the real answer.
 */
export function SpoofingConclusion({
  spoofing: { findings, isPartial },
  noisyIds,
}: SpoofingConclusionProps) {
  const headingId = useId();
  const { changed, replaced } = describeSpoofing(findings, noisyIds);
  const hasNoise = noisyIds.size > 0;

  return (
    <section aria-labelledby={headingId} className={styles.spoofing}>
      <div className="prose">
        <h4 id={headingId} className="text-h3">
          Does something change your values?
        </h4>
        {changed.length > 0 && (
          <p>
            <strong>Yes, it looks like it.</strong> Your browser or an extension
            changes what this page can read. The page sees only the traces
            below, not who left them.
          </p>
        )}
        {changed.length === 0 && replaced.length === 0 && (
          <p>
            <strong>We found nothing.</strong> The functions behind these
            signals look like the browser’s own, and we saw no values that
            contradict each other. This does not prove that nothing is changed:
            a careful change leaves no trace that this page can see.
          </p>
        )}
        {changed.length === 0 && replaced.length > 0 && (
          <p>
            <strong>We cannot tell.</strong> We saw no changed values, but
            something stands between this page and some functions of the
            browser. It may change the values or only watch who asks for them.
            This page cannot tell which.
          </p>
        )}
      </div>
      {changed.length > 0 && (
        <>
          <DataTable
            caption="Changed values"
            columns={CHANGED_COLUMNS}
            rows={changed}
            getRowKey={({ id }) => id}
          />
          <div className="prose">
            <p>
              A false value is useless for recognizing you if it keeps changing
              or if many people have it. But the change itself can make you
              stand out, because it can be rare.
            </p>
            <p>
              This table does not change the count above. A signal here can
              still be in the “can track you” list: a false value that stays the
              same works like a real one, and the other parts of the signal may
              be real.
            </p>
            {hasNoise && (
              <p>
                Values with noise count as protected by your browser, even if an
                extension added the noise. This page sees only the result.
              </p>
            )}
            {replaced.length > 0 && (
              <p>
                <strong>Something also stands</strong> between this page and
                some functions of the browser. It may change the values or only
                watch who asks for them. For each function below, this page
                cannot tell which.
              </p>
            )}
          </div>
        </>
      )}
      {replaced.length > 0 && (
        <>
          <DataTable
            caption="Functions with traces of a script"
            columns={REPLACED_COLUMNS}
            rows={replaced}
            getRowKey={({ id }) => id}
          />
          <div className="prose">
            <p>
              These traces do not change the count above. Any site can see them
              too, and a rare one can make you stand out.
            </p>
          </div>
        </>
      )}
      {isPartial && (
        <p className="muted">
          This page could not read the values in a new frame or in a background
          worker, so we compared less than usual.
        </p>
      )}
    </section>
  );
}
