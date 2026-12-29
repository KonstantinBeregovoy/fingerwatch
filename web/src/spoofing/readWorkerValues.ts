import { withTimeout } from '../lib/withTimeout';
import type { SharedValues } from './readValues';

/** The worker is a separate file, and a blocked one may never answer. */
const ANSWER_TIMEOUT_MS = 3000;

/** Reads the values in a new worker and stops it. Rejects if it is blocked. */
export async function readWorkerValues(): Promise<SharedValues> {
  const worker = new Worker(new URL('./values.worker.ts', import.meta.url), {
    type: 'module',
  });
  try {
    return await withTimeout(waitForAnswer(worker), ANSWER_TIMEOUT_MS);
  } finally {
    worker.terminate();
  }
}

function waitForAnswer(worker: Worker): Promise<SharedValues> {
  return new Promise((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<SharedValues>) => resolve(data);
    worker.onerror = () => reject(new Error('The worker did not start'));
  });
}
