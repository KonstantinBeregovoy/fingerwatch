import styles from './Intro.module.css';

export function Intro() {
  return (
    <div className={styles.intro}>
      <h1 className={`text-h2 ${styles.title}`}>Browser fingerprint test</h1>
      <p className="text-lede">
        See how websites can recognize you without cookies. Run the checks and
        find out what your own browser gives away.
      </p>
    </div>
  );
}
