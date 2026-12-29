import type { SignalGroups } from '../signals/compareSignals';
import { SIGNAL_NAMES } from './signalNames';

interface BrowserConclusionProps {
  signals: SignalGroups;
  /** There was a check before this one in the same tab. */
  isRepeated: boolean;
  /** The hashes are kept for the next check. */
  isSaved: boolean;
}

/** The result of the Browser check in plain words. */
export function BrowserConclusion({
  signals: { same, changed, appeared, unavailable },
  isRepeated,
  isSaved,
}: BrowserConclusionProps) {
  const available = same.length + changed.length + appeared.length;
  const total = available + unavailable.length;

  return (
    <div className="prose">
      <h4 className="text-h3">What this means</h4>
      <p>
        This page read {available} of {total} signals from your browser and
        needed no permission for it. Together they make a fingerprint, and the
        nickname is its short name. Any site can do the same and try to
        recognize you without cookies.
      </p>
      {isRepeated ? (
        <>
          <SignalList
            title={`Stayed the same since your last check: ${same.length} of ${total}`}
            ids={same}
          >
            A site can try to recognize you by them. It works better if few
            people have the same values.
          </SignalList>
          <SignalList
            title={`Changed: ${changed.length} of ${total}`}
            ids={changed}
          >
            It is harder to recognize you by a value that keeps changing. Your
            browser may be hiding the real one, or something is different now,
            such as the zoom or the monitor.
          </SignalList>
          <SignalList
            title={`Not available last time: ${appeared.length} of ${total}`}
            ids={appeared}
          />
        </>
      ) : (
        <SignalList title="A site can try to track you by" ids={appeared} />
      )}
      <SignalList title="Your browser did not give" ids={unavailable} />
      <p>
        {isRepeated
          ? 'This compares two checks in this tab. Some browsers change the values only for a new session. To see it, compare the nickname in a new private window.'
          : isSaved &&
            'Run the check again to see which values change and which stay the same.'}
      </p>
      {isSaved && (
        <p className="muted">
          To compare, this tab keeps the hashes of your last check, short codes
          made from the values, until you close it. They are not sent anywhere.
        </p>
      )}
    </div>
  );
}

interface SignalListProps {
  title: string;
  ids: readonly string[];
  children?: string;
}

function SignalList({ title, ids, children }: SignalListProps) {
  if (ids.length === 0) {
    return null;
  }
  return (
    <>
      <p>
        <strong>
          {title}
          {children ? '.' : ':'}
        </strong>{' '}
        {children}
      </p>
      <ul>
        {ids.map((id) => (
          <li key={id}>{SIGNAL_NAMES[id] ?? id}</li>
        ))}
      </ul>
    </>
  );
}
