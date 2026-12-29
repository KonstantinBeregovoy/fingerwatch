import { describe, expect, it } from 'vitest';
import { findDifferent } from './findDifferent';

const REAL = {
  hardwareConcurrency: '10',
  deviceMemory: '8',
  language: 'en-US',
  intl: 'Europe/Berlin',
};

describe('findDifferent', () => {
  it('finds nothing when all places agree', () => {
    expect(findDifferent(REAL, REAL, REAL)).toEqual([]);
  });

  it('finds a value changed only on the page', () => {
    const page = { ...REAL, hardwareConcurrency: '3' };
    expect(findDifferent(page, REAL, REAL)).toEqual([
      {
        type: 'different',
        value: 'hardwareConcurrency',
        readings: { page: '3', frame: '10', worker: '10' },
      },
    ]);
  });

  it('finds a value changed on the page and in frames, but not in workers', () => {
    const page = { ...REAL, intl: 'UTC' };
    expect(findDifferent(page, page, REAL)).toEqual([
      {
        type: 'different',
        value: 'intl',
        readings: { page: 'UTC', frame: 'UTC', worker: 'Europe/Berlin' },
      },
    ]);
  });

  it('does not take a missing value or place for a difference', () => {
    const withoutMemory = { ...REAL, deviceMemory: undefined };
    expect(findDifferent(REAL, withoutMemory, undefined)).toEqual([]);
    expect(findDifferent(withoutMemory, REAL, REAL)).toEqual([]);
    expect(findDifferent(undefined, REAL, REAL)).toEqual([]);
  });
});
