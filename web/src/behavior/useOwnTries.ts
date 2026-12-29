import { useRef, useSyncExternalStore } from 'react';
import type { BehaviorResult } from '../../../worker/src/behavior/behaviorApi';
import { deleteBehavior, sendBehavior } from '../api/behavior';
import { createQueue } from '../lib/createQueue';
import {
  addOwnId,
  hasOwnIds,
  loadOwnIds,
  removeOwnIds,
  subscribeOwnIds,
} from './ownIds';

const enqueue = createQueue();

/** The tries that this browser has saved on the server. */
export function useOwnTries() {
  const hasTries = useSyncExternalStore(
    subscribeOwnIds,
    hasOwnIds,
    // For the prerendered page, which knows nothing about the visitor.
    () => false,
  );
  /** ID of a try without an answer: the server may have saved it. */
  const pendingId = useRef<string>(null);

  /** Saves the try. Rejects if there is no answer: call it again then. */
  async function compare(vector: number[]): Promise<BehaviorResult> {
    const ownIds = loadOwnIds();
    let id = pendingId.current;
    // The other tab of the page may have deleted it in the meantime.
    if (!id || !ownIds.includes(id)) {
      id = crypto.randomUUID();
      // Before sending: the answer may get lost.
      pendingId.current = id;
      addOwnId(id);
    }
    const result = await sendBehavior(id, vector, ownIds);
    pendingId.current = null;
    return result;
  }

  /** Resolves with false if something is left. */
  async function deleteAll(): Promise<boolean> {
    const ids = loadOwnIds();
    const failed = await deleteBehavior(ids);
    removeOwnIds(ids.filter((id) => !failed.includes(id)));
    pendingId.current = null;
    return failed.length === 0;
  }

  return {
    hasTries,
    compare: (vector: number[]) => enqueue(() => compare(vector)),
    deleteAll: () => enqueue(deleteAll),
  };
}
