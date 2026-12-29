import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readWorkerValues } from './readWorkerValues';

const terminate = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  terminate.mockClear();
});

describe('readWorkerValues', () => {
  it('returns the answer and stops the worker', async () => {
    stubWorker((worker) => worker.onmessage?.({ data: { language: 'en' } }));
    expect(await readWorkerValues()).toEqual({ language: 'en' });
    expect(terminate).toHaveBeenCalledOnce();
  });

  it('rejects when the worker fails and stops it', async () => {
    stubWorker((worker) => worker.onerror?.());
    await expect(readWorkerValues()).rejects.toThrow('did not start');
    expect(terminate).toHaveBeenCalledOnce();
  });

  it('does not wait forever', async () => {
    stubWorker(() => {});
    const result = expect(readWorkerValues()).rejects.toThrow('Timed out');
    await vi.advanceTimersByTimeAsync(3000);
    await result;
    expect(terminate).toHaveBeenCalledOnce();
  });

  it('rejects when workers are blocked', async () => {
    vi.stubGlobal('Worker', undefined);
    await expect(readWorkerValues()).rejects.toThrow();
  });
});

interface FakeWorker {
  onmessage?: (event: { data: unknown }) => void;
  onerror?: () => void;
}

function stubWorker(answer: (worker: FakeWorker) => void) {
  vi.stubGlobal(
    'Worker',
    class implements FakeWorker {
      onmessage?: (event: { data: unknown }) => void;
      onerror?: () => void;
      terminate = terminate;
      constructor() {
        queueMicrotask(() => answer(this));
      }
    },
  );
}
