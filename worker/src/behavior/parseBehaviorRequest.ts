import { MAX_OWN_IDS, MAX_VALUE, VECTOR_LENGTH } from './behaviorApi';
import type { BehaviorRequest } from './behaviorApi';

/** Much more than a valid request needs. */
const MAX_BODY_LENGTH = 6000;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Reads the body, or returns null if it is not what the site sends. */
export function parseBehaviorRequest(body: string): BehaviorRequest | null {
  if (body.length > MAX_BODY_LENGTH) {
    return null;
  }
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) {
    return null;
  }
  const {
    id,
    vector,
    ownIds,
  }: Partial<Record<keyof BehaviorRequest, unknown>> = data;
  return isId(id) && isVector(vector) && isIdList(ownIds)
    ? { id, vector, ownIds }
    : null;
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value);
}

function isVector(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === VECTOR_LENGTH &&
    value.every(
      (item) => typeof item === 'number' && Math.abs(item) <= MAX_VALUE,
    ) &&
    // Zeros have no direction, so nothing can be similar to them.
    value.some((item) => item !== 0)
  );
}

function isIdList(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.length <= MAX_OWN_IDS && value.every(isId)
  );
}
