import { MAX_OWN_IDS } from '../../../worker/src/behavior/behaviorApi';
import type {
  BehaviorRequest,
  BehaviorResult,
} from '../../../worker/src/behavior/behaviorApi';
import { callApi } from './callApi';

/** Saves one try on the server and compares it with the others. */
export async function sendBehavior(
  id: string,
  vector: number[],
  ownIds: readonly string[],
): Promise<BehaviorResult> {
  const body: BehaviorRequest = {
    id,
    vector,
    ownIds: ownIds.slice(-MAX_OWN_IDS),
  };
  const response = await callApi('/api/behavior', 'POST', body);
  const result: unknown = await response.json();
  if (!isBehaviorResult(result)) {
    throw new TypeError('Unexpected answer of the server');
  }
  return result;
}

/** Deletes records and returns the IDs of those that failed. */
export async function deleteBehavior(
  ids: readonly string[],
): Promise<string[]> {
  const outcomes = await Promise.allSettled(
    ids.map((id) => callApi(`/api/behavior/${id}`, 'DELETE')),
  );
  return ids.filter((_, index) => outcomes[index].status === 'rejected');
}

function isBehaviorResult(value: unknown): value is BehaviorResult {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const { own, others }: Partial<Record<keyof BehaviorResult, unknown>> = value;
  return isNumberOrNull(own) && isNumberOrNull(others);
}

function isNumberOrNull(value: unknown): value is number | null {
  return value === null || typeof value === 'number';
}
