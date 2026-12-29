import { describe, expect, it } from 'vitest';
import { hashValue } from './hash';
import { ADJECTIVES, NOUNS, getNickname } from './nickname';

describe('getNickname', () => {
  it('always gives the same nickname for the same hash', () => {
    // Fixed values: a failure here means existing visitors would get new nicknames.
    expect(getNickname('00000000'.repeat(8))).toBe('Fast Tiger');
    expect(getNickname('ffffffff'.repeat(8))).toBe('Ancient Starling');
    expect(
      getNickname(
        '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      ),
    ).toBe('Dreamy Penguin');
  });

  it('takes the adjective from offset 0 and the noun from offset 8', () => {
    expect(getNickname('0000000100000000')).toBe('Brave Tiger');
    expect(getNickname('0000000000000001')).toBe('Fast Lion');
  });

  it('ignores the rest of the hash', () => {
    expect(getNickname('0000000100000001' + 'ab'.repeat(24))).toBe(
      getNickname('0000000100000001' + 'cd'.repeat(24)),
    );
  });

  it('rejects a string that is not a hex hash', () => {
    for (const value of ['', '00000001', 'unavailable-value']) {
      expect(() => getNickname(value)).toThrow(TypeError);
    }
  });
});

describe('dictionaries', () => {
  it('keep every word in its place', async () => {
    // Hashes of the whole lists: any replaced or moved word changes nicknames.
    expect(await hashValue(ADJECTIVES)).toBe(
      '712238e139d6453d41f6a7d1518d41bc8f304ba6955f1d4f7883519af9abe9ca',
    );
    expect(await hashValue(NOUNS)).toBe(
      'd1a26229ce91e32d18f7a598f2b9078d034b013f3f1dad8f970f4eede0d10c57',
    );
  });

  it('have no repeated words', () => {
    expect(new Set(ADJECTIVES).size).toBe(ADJECTIVES.length);
    expect(new Set(NOUNS).size).toBe(NOUNS.length);
  });
});
