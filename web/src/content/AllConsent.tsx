import styles from './AllConsent.module.css';
import { BehaviorConsent } from './BehaviorConsent';
import { SupercookiesConsent } from './SupercookiesConsent';

/** One consent for all checks. */
export function AllConsent() {
  return (
    <>
      <p>
        You agree to four checks at once. The “Delete my data” button on this
        tab deletes everything they save.
      </p>
      <h3 className={styles.heading}>Browser</h3>
      <p>
        Your browser computes a fingerprint. It is not sent or stored anywhere.
      </p>
      <h3 className={styles.heading}>Network</h3>
      <p>
        One request shows what our server sees, such as your IP address. The
        server does not save it.
      </p>
      <h3 className={styles.heading}>Supercookies</h3>
      <SupercookiesConsent />
      <h3 className={styles.heading}>Behavior</h3>
      <p>
        It starts only when you do the test. You can skip it and still see the
        other results.
      </p>
      <BehaviorConsent />
    </>
  );
}
