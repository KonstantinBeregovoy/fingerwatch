import type { SignalGroups } from '../signals/compareSignals';
import type { TrackingGroups } from '../signals/groupByTracking';
import { SIGNAL_NAMES } from './signalNames';

interface BrowserConclusionProps {
  tracking: TrackingGroups;
  /** Only if there was a check before this one in the same tab. */
  changes?: SignalGroups;
  /** The hashes are kept for the next check. */
  isSaved: boolean;
}

/** The result of the Browser check in plain words. */
export function BrowserConclusion({
  tracking: { trackable, protected: hidden, unavailable },
  changes,
  isSaved,
}: BrowserConclusionProps) {
  const total = trackable.length + hidden.length + unavailable.length;

  return (
    <div className="prose">
      <h4 className="text-h3">What this means</h4>
      <p>
        This page read these signals from your browser and needed no permission
        for it. Together they make a fingerprint, and the nickname is its short
        name. Any site can do the same and try to recognize you without cookies.
      </p>
      <SignalList
        title={`A site can try to track you by ${trackable.length} of ${total} signals`}
        ids={trackable}
      />
      <SignalList
        title={`Your browser protects ${hidden.length} of ${total}`}
        ids={hidden}
      >
        It changes these values or a part of them.
      </SignalList>
      <SignalList
        title={`Your browser did not give ${unavailable.length} of ${total}`}
        ids={unavailable}
      />
      <p className="muted">
        The refresh rate is not counted, because it can change by itself. This
        page cannot see every protection. A browser can also change a value only
        once per session or give the same value to many people, as Tor Browser
        does.
      </p>
      {changes && (
        <>
          <p>
            <strong>Since your last check:</strong>{' '}
            {`${changes.same.length} the same, ${changes.changed.length} changed.`}
          </p>
          <SignalList title="Changed" ids={changes.changed} />
          <SignalList title="Not available last time" ids={changes.appeared} />
        </>
      )}
      <p>
        {changes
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
