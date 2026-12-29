import { expect, it, vi } from 'vitest';
import { getNetworkInfo } from '../api/getNetworkInfo';
import { collectSignals } from '../signals/collectSignals';
import { checkAllStorages } from '../supercookies/storages';
import { runChecks } from './runChecks';

vi.mock('../api/getNetworkInfo');
vi.mock('../signals/collectSignals');
vi.mock('../supercookies/storages');

it('keeps the other results when one check fails', async () => {
  const browser = { results: [], hash: '', nickname: 'Swift Otter' };
  vi.mocked(collectSignals).mockResolvedValue(browser);
  vi.mocked(getNetworkInfo).mockRejectedValue(new Error('offline'));
  vi.mocked(checkAllStorages).mockResolvedValue([]);

  await expect(runChecks()).resolves.toEqual({
    browser,
    network: null,
    supercookies: [],
  });
});
