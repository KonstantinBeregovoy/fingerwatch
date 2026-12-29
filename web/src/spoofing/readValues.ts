import type { ValueId } from './finding';

/** Values that every browser gives the same way on a page and in a worker. */
export type SharedValues = Partial<Record<ValueId, string>>;

type Scope = Pick<typeof globalThis, 'navigator' | 'Intl'>;

/** Reads the values in the page, in a frame or in a worker. */
export function readValues({ navigator, Intl }: Scope): SharedValues {
  // deviceMemory exists only in Chromium, so TypeScript does not know it.
  const {
    hardwareConcurrency,
    deviceMemory,
    language,
  }: Navigator & {
    deviceMemory?: number;
  } = navigator;
  return {
    hardwareConcurrency: toText(hardwareConcurrency),
    deviceMemory: toText(deviceMemory),
    language: toText(language),
    intl: toText(new Intl.DateTimeFormat().resolvedOptions().timeZone),
  };
}

function toText(value: string | number | undefined): string | undefined {
  return value === undefined ? undefined : String(value);
}
