/** Answer of `GET /api/network`. `null`: the server does not know the value. */
export interface NetworkInfo {
  ip: string | null;
  /** Two letters, or "T1" for the Tor network. */
  country: string | null;
  /** Number of the network (provider) that the address belongs to. */
  asn: number | null;
  httpProtocol: string | null;
  tlsVersion: string | null;
  tlsCipher: string | null;
  /**
   * Name and value of each header as the browser sent it, without credentials
   * and without what Cloudflare adds or rewrites.
   */
  headers: [name: string, value: string][];
}
