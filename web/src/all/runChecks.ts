import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { getNetworkInfo } from '../api/getNetworkInfo';
import { BROWSER_SIGNALS } from '../signals/browserSignals';
import { collectSignals } from '../signals/collectSignals';
import type { Fingerprint } from '../signals/collectSignals';
import type { StorageResult } from '../supercookies/checkStorages';
import { checkAllStorages } from '../supercookies/storages';

/** `null`: the check could not finish. */
export interface CheckResults {
  browser: Fingerprint | null;
  network: NetworkInfo | null;
  supercookies: StorageResult[] | null;
}

/** All checks that need nothing from the visitor. One can fail alone. */
export async function runChecks(): Promise<CheckResults> {
  const [browser, network, supercookies] = await Promise.all([
    orNull(collectSignals(BROWSER_SIGNALS)),
    orNull(getNetworkInfo()),
    orNull(checkAllStorages()),
  ]);
  return { browser, network, supercookies };
}

function orNull<T>(check: Promise<T>): Promise<T | null> {
  return check.catch(() => null);
}
