import { BUILT_INS } from './builtIns';
import type { Finding, Realm } from './finding';
import { findDifferent } from './findDifferent';
import { findReplaced } from './findReplaced';
import { openFrame } from './openFrame';
import { readValues } from './readValues';
import type { SharedValues } from './readValues';
import { readWorkerValues } from './readWorkerValues';

export interface Spoofing {
  findings: readonly Finding[];
  /**
   * The values could not be read on the page, in the frame or in the worker,
   * for example because one is blocked or late, so less was compared.
   */
  isPartial: boolean;
}

/**
 * Looks for built-in functions that are not the browser's own, and for values
 * that differ between the page, a new frame and a worker. It never rejects,
 * and its result is not a part of the fingerprint.
 */
export async function findSpoofing(): Promise<Spoofing> {
  const page = window as Realm;
  const frame = openFrame();
  let findings: Finding[];
  let frameValues: SharedValues | undefined;
  try {
    findings = findReplaced(BUILT_INS, page, frame?.realm ?? page);
    frameValues = frame && readSafely(frame.realm);
  } finally {
    frame?.close();
  }

  const pageValues = readSafely(page);
  const workerValues = await readWorkerValues().catch(() => undefined);
  return {
    findings: [
      ...findings,
      ...findDifferent(pageValues, frameValues, workerValues),
    ],
    isPartial: !pageValues || !frameValues || !workerValues,
  };
}

function readSafely(realm: Realm): SharedValues | undefined {
  try {
    return readValues(realm);
  } catch {
    return undefined;
  }
}
