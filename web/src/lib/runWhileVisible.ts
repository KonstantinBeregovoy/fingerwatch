/**
 * Runs something that browsers pause in a hidden tab. Waits until the page is
 * visible and starts again if it failed because the visitor left the page.
 */
export async function runWhileVisible<T>(run: () => Promise<T>): Promise<T> {
  for (;;) {
    await waitUntilVisible();
    let wasHidden = false;
    const onChange = () => {
      wasHidden = true;
    };
    document.addEventListener('visibilitychange', onChange);
    try {
      return await run();
    } catch (error) {
      if (!wasHidden) {
        throw error;
      }
    } finally {
      document.removeEventListener('visibilitychange', onChange);
    }
  }
}

function waitUntilVisible(): Promise<void> {
  return new Promise((resolve) => {
    const check = () => {
      if (document.visibilityState === 'visible') {
        document.removeEventListener('visibilitychange', check);
        resolve();
      }
    };
    document.addEventListener('visibilitychange', check);
    check();
  });
}
