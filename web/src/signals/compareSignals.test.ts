import { describe, expect, it } from 'vitest';
import { groupSignals } from './compareSignals';
import { UNAVAILABLE } from './signal';
import type { SignalResult } from './signal';

const results = [
  createResult('canvas', 'pixels'),
  createResult('audio', 'samples'),
  createResult('refresh-rate', '60'),
  createResult('fonts', UNAVAILABLE),
];

describe('groupSignals', () => {
  it('compares nothing on the first check', () => {
    expect(groupSignals(results)).toEqual({
      same: [],
      changed: [],
      appeared: ['canvas', 'audio', 'refresh-rate'],
      unavailable: ['fonts'],
    });
  });

  it('groups the signals by what happened to them', () => {
    const lastCheck = {
      canvas: 'other',
      audio: 'hash of samples',
      'refresh-rate': UNAVAILABLE,
      fonts: UNAVAILABLE,
    };
    expect(groupSignals(results, lastCheck)).toEqual({
      same: ['audio'],
      changed: ['canvas'],
      appeared: ['refresh-rate'],
      unavailable: ['fonts'],
    });
  });
});

function createResult(id: string, value: string): SignalResult {
  return { id, label: id, value, hash: `hash of ${value}` };
}
