import type { Finding, Readings, Trait, ValueId } from './finding';

/** A part of the fingerprint and everything seen about it, in plain words. */
export interface SpoofingRow {
  id: ValueId;
  label: string;
  reasons: string[];
}

export interface SpoofingRows {
  /** The value itself is changed: it has noise, or its answers differ. */
  changed: SpoofingRow[];
  /**
   * Only the function is not the browser's own. This says nothing about the
   * value: a script can watch the calls and return the real answer.
   */
  replaced: SpoofingRow[];
}

const LABELS: Readonly<Record<ValueId, string>> = {
  canvas: 'Picture (Canvas)',
  webgl: 'Graphics chip (WebGL)',
  audio: 'Sound (Audio)',
  intl: 'Time zone and formats (Intl)',
  navigator: 'Browser details (navigator)',
  hardwareConcurrency: 'Processor cores (navigator)',
  deviceMemory: 'Memory (navigator)',
  language: 'Language (navigator)',
  screen: 'Screen',
  fonts: 'Fonts',
  'media-devices': 'Media devices',
};

const TRAITS: Readonly<Record<Trait, string>> = {
  source: 'is a script, not the browser’s own function.',
  wrapped: 'is wrapped: its source no longer has its name.',
  properties: 'has extra properties that a built-in function does not have.',
  fixed: 'is a plain value where the browser has its own function.',
  instance: 'is set on the object itself, over the browser’s own one.',
};

/**
 * Signals that came back changed in the noise check. The screen is not here:
 * a full-screen window is as big as the screen in any browser, so noise in
 * another signal does not prove that the size of the screen is changed.
 */
const NOISE: readonly { id: ValueId; reason: string }[] = [
  {
    id: 'canvas',
    reason: 'The page drew a picture and got back different pixels.',
  },
  {
    id: 'audio',
    reason: 'The page made the same sound twice and got different numbers.',
  },
];

/** One row for each part of the fingerprint, in the order of the signals. */
export function describeSpoofing(
  findings: readonly Finding[],
  noisyIds: ReadonlySet<string>,
): SpoofingRows {
  return {
    changed: toRows([
      ...findings.flatMap((finding) =>
        finding.type === 'different'
          ? [{ id: finding.value, reason: describeReadings(finding.readings) }]
          : [],
      ),
      ...NOISE.filter(({ id }) => noisyIds.has(id)),
    ]),
    replaced: toRows(
      findings.flatMap((finding) =>
        finding.type === 'replaced'
          ? [
              {
                id: finding.value,
                reason: `“${finding.name}” ${TRAITS[finding.trait]}`,
              },
            ]
          : [],
      ),
    ),
  };
}

function toRows(
  reasons: readonly { id: ValueId; reason: string }[],
): SpoofingRow[] {
  return (Object.keys(LABELS) as ValueId[]).flatMap((id) => {
    const own = reasons.filter((item) => item.id === id);
    return own.length > 0
      ? [{ id, label: LABELS[id], reasons: own.map(({ reason }) => reason) }]
      : [];
  });
}

function describeReadings({ page, frame, worker }: Readings): string {
  const places = [
    `this page gets “${page}”`,
    frame !== undefined && `a new frame gets “${frame}”`,
    worker !== undefined && `a background worker gets “${worker}”`,
  ].filter((place) => place !== false);
  return `The answers differ: ${places.join(', ')}.`;
}
