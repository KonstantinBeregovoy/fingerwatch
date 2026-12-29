import { expect, it } from 'vitest';
import { createQueue } from './createQueue';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

it('deletes only after a slow save has finished', async () => {
  const enqueue = createQueue();
  const log: string[] = [];
  const save = enqueue(async () => {
    await wait(10);
    log.push('saved');
  });
  const remove = enqueue(() => Promise.resolve(log.push('deleted')));
  await Promise.all([save, remove]);
  expect(log).toEqual(['saved', 'deleted']);
});

it('goes on after a failed task', async () => {
  const enqueue = createQueue();
  const failed = enqueue(() => Promise.reject(new Error('no answer')));
  const next = enqueue(() => Promise.resolve('done'));
  await expect(failed).rejects.toThrow('no answer');
  await expect(next).resolves.toBe('done');
});
