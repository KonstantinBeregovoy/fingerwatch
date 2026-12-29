/**
 * Serializes a value to the same string every time: object keys are sorted,
 * and values that JSON drops or merges (undefined, NaN, Infinity) stay distinct.
 * Throws on values without a stable text form (functions, Map, class instances).
 */
export function stableStringify(value: unknown): string {
  switch (typeof value) {
    case 'string':
      return JSON.stringify(value);
    case 'number':
    case 'boolean':
    case 'undefined':
      return String(value);
    case 'bigint':
      return `${value}n`;
    case 'object':
      return stringifyObject(value);
    default:
      throw new TypeError(`Cannot serialize a ${typeof value}`);
  }
}

function stringifyObject(value: object | null): string {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return stringifyList(value);
  }
  if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
    return stringifyList(value as unknown as ArrayLike<unknown>);
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError('Cannot serialize a non-plain object');
  }
  const entries = Object.entries(value)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`);
  return `{${entries.join(',')}}`;
}

function stringifyList(list: ArrayLike<unknown>): string {
  return `[${Array.from(list, stableStringify).join(',')}]`;
}

/** SHA-256 of the serialized value as 64 lowercase hex characters. */
export async function hashValue(value: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(stableStringify(value));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}
