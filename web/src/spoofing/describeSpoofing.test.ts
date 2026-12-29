import { describe, expect, it } from 'vitest';
import { describeSpoofing } from './describeSpoofing';
import type { Finding } from './finding';

const WRAPPED: Finding = {
  type: 'replaced',
  value: 'canvas',
  name: 'getImageData',
  trait: 'wrapped',
};
const DIFFERENT: Finding = {
  type: 'different',
  value: 'hardwareConcurrency',
  readings: { page: '3', worker: '10' },
};

describe('describeSpoofing', () => {
  it('has no rows without findings and noise', () => {
    expect(describeSpoofing([], new Set())).toEqual({
      changed: [],
      replaced: [],
    });
  });

  it('does not take a wrapped function for a changed value', () => {
    expect(describeSpoofing([WRAPPED], new Set())).toEqual({
      changed: [],
      replaced: [
        {
          id: 'canvas',
          label: 'Picture (Canvas)',
          reasons: [
            '“getImageData” is wrapped: its source no longer has its name.',
          ],
        },
      ],
    });
  });

  it('takes different answers and noise for changed values', () => {
    expect(describeSpoofing([DIFFERENT], new Set(['audio', 'canvas']))).toEqual(
      {
        changed: [
          {
            id: 'canvas',
            label: 'Picture (Canvas)',
            reasons: ['The page drew a picture and got back different pixels.'],
          },
          {
            id: 'audio',
            label: 'Sound (Audio)',
            reasons: [
              'The page made the same sound twice and got different numbers.',
            ],
          },
          {
            id: 'hardwareConcurrency',
            label: 'Processor cores (navigator)',
            reasons: [
              'The answers differ: this page gets “3”, a background worker gets “10”.',
            ],
          },
        ],
        replaced: [],
      },
    );
  });

  it('keeps both kinds apart for the same value', () => {
    const toDataURL: Finding = { ...WRAPPED, name: 'toDataURL' };
    const { changed, replaced } = describeSpoofing(
      [toDataURL, WRAPPED],
      new Set(['canvas']),
    );
    expect(changed).toHaveLength(1);
    expect(changed[0].reasons).toHaveLength(1);
    expect(replaced).toHaveLength(1);
    expect(replaced[0].reasons).toHaveLength(2);
  });

  it('does not take a full-screen window for a changed screen', () => {
    const { changed } = describeSpoofing([], new Set(['canvas', 'screen']));
    expect(changed.map(({ id }) => id)).toEqual(['canvas']);
  });
});
