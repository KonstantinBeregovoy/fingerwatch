/** What the visitor agrees to. The button that deletes it is not named here. */
export function SupercookiesConsent() {
  return (
    <>
      <p>
        This check saves a random ID in your browser: in localStorage, in
        IndexedDB, in the Cache API and in the cache of the browser. The ID says
        nothing about you.
      </p>
      <p>
        The browser sends the ID from its cache to our server with each check.
        The server sends it back and does not store it.
      </p>
    </>
  );
}
