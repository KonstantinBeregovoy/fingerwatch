import { useState } from 'react';
import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { getNetworkInfo } from '../api/getNetworkInfo';
import { CheckTab } from '../components/CheckTab';
import { NetworkResult } from '../components/NetworkResult';
import { Callout } from '../ds-candidates/Callout';

export function NetworkTab() {
  const [isRunning, setIsRunning] = useState(false);
  // Only in memory: the site promises not to save this data. A failed check
  // keeps them, so that the next one still has something to compare with.
  const [info, setInfo] = useState<NetworkInfo>();
  const [lastInfo, setLastInfo] = useState<NetworkInfo>();
  const [hasFailed, setHasFailed] = useState(false);

  async function run() {
    setIsRunning(true);
    setHasFailed(false);
    try {
      const newInfo = await getNetworkInfo();
      setLastInfo(info);
      setInfo(newInfo);
    } catch {
      setHasFailed(true);
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <CheckTab
      title="Network"
      description="Every request tells the server something about you before any script runs: your IP address, how your browser connects and the headers it sends. This check sends one request and shows what the server saw. Nothing is saved."
      onRun={() => void run()}
      isRunning={isRunning}
      doneMessage={
        hasFailed
          ? 'The check could not finish.'
          : info && 'Check complete. The tables show what the server saw.'
      }
    >
      {hasFailed ? (
        <Callout title="The check could not finish">
          <p>
            The page did not get a usable answer from the server. Check your
            connection or try again later. An ad blocker can also stop the
            request.
          </p>
        </Callout>
      ) : (
        info && <NetworkResult info={info} lastInfo={lastInfo} />
      )}
    </CheckTab>
  );
}
