/** What the visitor agrees to. "Delete my data" has to be on the same tab. */
export function BehaviorConsent() {
  return (
    <>
      <p>
        This check measures the rhythm of your typing, your mouse and your
        scrolling. When you press “Compare”, it sends 50 numbers about the
        rhythm to our server.
      </p>
      <p>
        The server saves the numbers with a random ID and the date, and compares
        them with the tries of other visitors. It does not save your name or IP
        address. It only counts the requests from one address for about a
        minute, to stop floods. Still, a typing rhythm can count as biometric
        data: it may be possible to recognize you by it.
      </p>
      <p>
        The record is deleted after 14 days at most, or earlier with the “Delete
        my data” button. For this your browser remembers the ID of the record.
        Backups of the database keep deleted records for 7 more days.
      </p>
    </>
  );
}
