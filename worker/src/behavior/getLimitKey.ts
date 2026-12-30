/** Groups of an IPv6 address that name the network, the rest is the device. */
const NETWORK_GROUPS = 4;
const ALL_GROUPS = 8;

/**
 * Whose requests are counted together. One home usually has a whole IPv6
 * network (/64) and can take a new address for every request, so only the
 * network counts.
 */
export function getLimitKey(ip: string): string {
  if (!ip.includes(':')) {
    return ip;
  }
  // "::" stands for as many zero groups as are missing.
  const [start, end] = ip
    .split('::')
    .map((part) => (part === '' ? [] : part.split(':')));
  const groups = end
    ? [
        ...start,
        ...Array<string>(ALL_GROUPS - start.length - end.length).fill('0'),
        ...end,
      ]
    : start;
  return groups.slice(0, NETWORK_GROUPS).join(':');
}
