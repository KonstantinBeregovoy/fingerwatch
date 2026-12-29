/**
 * Runs tasks one after another, in the order of the calls. Two tabs of the page
 * use the same data: a deletion must not overtake a save that has not finished.
 */
export function createQueue() {
  let last: Promise<unknown> = Promise.resolve();

  return function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = last.then(task);
    // A failed task does not stop the next one.
    last = result.catch(() => {});
    return result;
  };
}
