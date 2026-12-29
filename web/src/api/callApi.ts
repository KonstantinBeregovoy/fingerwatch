// Locally the API is a separate program: `npm run dev:worker`.
// In production it is on the same origin as the site.
const API_ORIGIN = import.meta.env.DEV ? 'http://localhost:5184' : '';

const TIMEOUT_MS = 10_000;

/** Sends a request to the server. Rejects if the answer is not a success. */
export async function callApi(
  path: `/api/${string}`,
  method: 'GET' | 'POST' | 'DELETE' = 'GET',
  /** Sent as JSON. */
  body?: object,
): Promise<Response> {
  const response = await fetch(`${API_ORIGIN}${path}`, {
    method,
    ...(body && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    // The checks do not need cookies, so they stay in the browser.
    credentials: 'omit',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`The server answered ${response.status}`);
  }
  return response;
}
