import type { NetworkInfo } from '../../../worker/src/networkInfo';
import { callApi } from './callApi';
import { isNetworkInfo } from './isNetworkInfo';

/** Asks the server what it sees about this visitor. */
export async function getNetworkInfo(): Promise<NetworkInfo> {
  const response = await callApi('/api/network');
  const info: unknown = await response.json();
  if (!isNetworkInfo(info)) {
    throw new TypeError('Unexpected answer of the server');
  }
  return info;
}
