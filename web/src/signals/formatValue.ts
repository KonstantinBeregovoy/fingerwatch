/** Short text of a signal value for the results table: long lists become a count. */
export function formatValue(value: unknown): string {
  if (!isRecord(value)) {
    return formatItem(value);
  }
  return Object.entries(value)
    .map(([key, item]) => `${key}: ${formatItem(item)}`)
    .join(', ');
}

function formatItem(item: unknown): string {
  if (ArrayBuffer.isView(item)) {
    return `${item.byteLength} bytes`;
  }
  if (Array.isArray(item)) {
    return `${item.length} items`;
  }
  if (isRecord(item)) {
    return `${Object.keys(item).length} values`;
  }
  return String(item);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    !ArrayBuffer.isView(value)
  );
}
