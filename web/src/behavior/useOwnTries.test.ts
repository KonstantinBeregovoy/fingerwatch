// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { deleteBehavior, sendBehavior } from '../api/behavior';
import { loadOwnIds, removeOwnIds } from './ownIds';
import { useOwnTries } from './useOwnTries';

vi.mock('../api/behavior', () => ({
  sendBehavior: vi.fn(),
  deleteBehavior: vi.fn(),
}));

const VECTOR = [1];
const ANSWER = { own: null, others: null };

beforeEach(() => {
  vi.mocked(sendBehavior).mockReset().mockResolvedValue(ANSWER);
  vi.mocked(deleteBehavior).mockReset().mockResolvedValue([]);
});

afterEach(() => {
  cleanup();
  removeOwnIds(loadOwnIds());
});

const getSentIds = () => vi.mocked(sendBehavior).mock.calls.map(([id]) => id);

it('remembers the ID before sending, so a lost record can be deleted', async () => {
  let known: string[] = [];
  vi.mocked(sendBehavior).mockImplementation(() => {
    known = loadOwnIds();
    return Promise.reject(new Error('No answer'));
  });
  const { result } = renderHook(useOwnTries);

  await act(() =>
    expect(result.current.compare(VECTOR)).rejects.toThrow('No answer'),
  );

  expect(known).toEqual(getSentIds());
  expect(loadOwnIds()).toEqual(known);
  expect(result.current.hasTries).toBe(true);
});

it('repeats a try without an answer with the same ID, then takes a new one', async () => {
  vi.mocked(sendBehavior).mockRejectedValueOnce(new Error('No answer'));
  const { result } = renderHook(useOwnTries);

  await act(() => result.current.compare(VECTOR).catch(() => {}));
  await act(() => result.current.compare(VECTOR));
  await act(() => result.current.compare(VECTOR));

  const [first, second, third] = getSentIds();
  expect(second).toBe(first);
  expect(third).not.toBe(first);
  expect(loadOwnIds()).toEqual([first, third]);
});

it('deletes every try and forgets its ID', async () => {
  const { result } = renderHook(useOwnTries);
  await act(() => result.current.compare(VECTOR));
  await act(() => result.current.compare(VECTOR));

  const isDeleted = await act(() => result.current.deleteAll());

  expect(isDeleted).toBe(true);
  expect(deleteBehavior).toHaveBeenCalledWith(getSentIds());
  expect(loadOwnIds()).toEqual([]);
  expect(result.current.hasTries).toBe(false);
});

it('keeps the ID of a try that could not be deleted', async () => {
  const { result } = renderHook(useOwnTries);
  await act(() => result.current.compare(VECTOR));
  await act(() => result.current.compare(VECTOR));
  const [first, second] = getSentIds();
  vi.mocked(deleteBehavior).mockResolvedValue([second]);

  const isDeleted = await act(() => result.current.deleteAll());

  expect(isDeleted).toBe(false);
  expect(loadOwnIds()).toEqual([second]);
  expect(first).not.toBe(second);
});
