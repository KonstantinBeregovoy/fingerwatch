import { describe, expect, it } from 'vitest';
import { getNickname } from '../lib/nickname';
import { collectSignals } from './collectSignals';
import { refreshRateSignal } from './refreshRate';
import { createSignal } from './signal';

const first = createSignal('first', 'First', () => 1);
const second = createSignal('second', 'Second', () => 2);

describe('collectSignals', () => {
  it('returns the results in order, with one hash and its nickname', async () => {
    const fingerprint = await collectSignals([first, second]);
    expect(fingerprint.results.map(({ value }) => value)).toEqual([1, 2]);
    expect(fingerprint.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(fingerprint.nickname).toBe(getNickname(fingerprint.hash));
  });

  it('gives the same hash for the same signals', async () => {
    const { hash } = await collectSignals([first, second]);
    expect((await collectSignals([first, second])).hash).toBe(hash);
  });

  it('keeps the other signals when one fails', async () => {
    const broken = createSignal('broken', 'Broken', () => {
      throw new Error('blocked');
    });
    const { results } = await collectSignals([first, broken, second]);
    expect(results.map(({ value }) => value)).toEqual([1, 'unavailable', 2]);
  });

  it('gives another hash when one signal changes', async () => {
    const { hash } = await collectSignals([first, second]);
    const changed = createSignal('second', 'Second', () => 3);
    expect((await collectSignals([first, changed])).hash).not.toBe(hash);
  });

  it('shows the refresh rate, but keeps it out of the nickname', async () => {
    const getRate = (rate: number) =>
      createSignal('refresh-rate', 'Refresh rate', () => rate);
    const at120 = await collectSignals([first, getRate(120)]);
    const at60 = await collectSignals([first, getRate(60)]);
    expect(at60.results.map(({ value }) => value)).toEqual([1, 60]);
    expect(at60.hash).toBe(at120.hash);
    expect(at60.nickname).toBe(at120.nickname);
    // The real signal has the same id. Without a page it is "unavailable".
    const real = await collectSignals([first, refreshRateSignal]);
    expect(real.hash).toBe(at120.hash);
  });
});
