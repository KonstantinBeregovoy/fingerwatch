import { expect, it } from 'vitest';
import { getLanguages } from './getLanguages';

it('reads the language codes without the weights', () => {
  expect(getLanguages('nl-NL,nl;q=0.9, en;q=0.7')).toEqual([
    'nl-NL',
    'nl',
    'en',
  ]);
  expect(getLanguages('')).toEqual([]);
});
