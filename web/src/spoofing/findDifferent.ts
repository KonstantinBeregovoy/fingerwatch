import type { Finding, ValueId } from './finding';
import type { SharedValues } from './readValues';

const VALUES: readonly ValueId[] = [
  'hardwareConcurrency',
  'deviceMemory',
  'language',
  'intl',
];

/** Finds the values that are not the same everywhere. A missing one is skipped. */
export function findDifferent(
  page: SharedValues | undefined,
  frame: SharedValues | undefined,
  worker: SharedValues | undefined,
): Finding[] {
  return VALUES.flatMap((value): Finding[] => {
    const readings = {
      page: page?.[value],
      frame: frame?.[value],
      worker: worker?.[value],
    };
    const isDifferent = [readings.frame, readings.worker].some(
      (reading) => reading !== undefined && reading !== readings.page,
    );
    return readings.page !== undefined && isDifferent
      ? [
          {
            type: 'different',
            value,
            readings: { ...readings, page: readings.page },
          },
        ]
      : [];
  });
}
