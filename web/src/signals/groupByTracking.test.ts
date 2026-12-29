import { describe, expect, it } from 'vitest';
import { groupByTracking } from './groupByTracking';
import { UNAVAILABLE } from './signal';
import type { SignalResult } from './signal';

describe('groupByTracking', () => {
  it('groups the signals and does not count the refresh rate', () => {
    const results = [
      createResult('canvas', 'pixels'),
      createResult('webgl', 'chip'),
      createResult('refresh-rate', '60'),
      createResult('fonts', UNAVAILABLE),
    ];
    expect(groupByTracking(results, new Set(['canvas', 'fonts']))).toEqual({
      trackable: ['webgl'],
      protected: ['canvas'],
      unavailable: ['fonts'],
      notCounted: ['refresh-rate'],
    });
  });
});

function createResult(id: string, value: string): SignalResult {
  return { id, label: id, value, hash: `hash of ${value}` };
}
