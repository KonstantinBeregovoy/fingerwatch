import { useState } from 'react';
import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { getNetworkInfo } from '../api/getNetworkInfo';
import { CheckTab } from '../components/CheckTab';
import { NetworkResult } from '../components/NetworkResult';
import { Callout } from '../ds-candidates/Callout';

export function NetworkTab() {
  const [isRunning, setIsRunning] = useState(false);
  const [info, setInfo] = useState<NetworkInfo>();
  const [hasFailed, setHasFailed] = useState(false);

  async function run() {
    setIsRunning(true);
    setHasFailed(false);
    try {
      setInfo(await getNetworkInfo());
    } catch {
      setInfo(undefined);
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
        info && <NetworkResult info={info} />
      )}
    </CheckTab>
  );
}
