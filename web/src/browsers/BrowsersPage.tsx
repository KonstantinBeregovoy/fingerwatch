import { Section, Sections, Wrap } from 'bereg-ds/react';
import { Footer } from '../content/Footer';
import { Callout } from '../ds-candidates/Callout';
import styles from './BrowsersPage.module.css';
import { formatList } from '../lib/formatList';
import { formatDate } from './formatDate';
import { MeasurementTables } from './MeasurementTables';
import type { Measurement } from './measurements';

interface BrowsersPageProps {
  /** The newest one first. */
  measurements: readonly [Measurement, ...Measurement[]];
}

/** What the Browser check showed in different browsers. Not a rating. */
export function BrowsersPage({
  measurements: [latest, ...earlier],
}: BrowsersPageProps) {
  const names = latest.browsers.map(({ name }) => name);

  return (
    <>
      <header className="site-header">
        <Wrap>
          <a className="brand" href="/">
            Trace Lab
          </a>
        </Wrap>
      </header>
      <main className={styles.main}>
        <Wrap>
          <div className={styles.intro}>
            <h1 className="text-h2">What we measured in different browsers</h1>
            <p className="text-lede">
              The same fingerprint test in {formatList(names)}, in a normal and
              a private window. The browsers are in alphabetical order: this is
              not a rating.
            </p>
            <Callout title="Always check it yourself">
              <p>
                These are results from one device. Your device, your settings
                and the next version of a browser can change them.
              </p>
              <p>
                <a className="btn btn-primary" href="/">
                  Test your browser
                </a>
              </p>
            </Callout>
          </div>
          <Sections>
            <Section
              id="results-heading"
              title={`Results of ${formatDate(latest.date)}`}
            >
              <MeasurementTables measurement={latest} />
            </Section>
            <Section id="reading-heading" title="How to read this">
              <div className="prose">
                <ul>
                  <li>
                    <strong>The count</strong> shows how many of the counted
                    signals gave a value without traces of protection. Fewer is
                    better for you, but the count does not see everything.
                  </li>
                  <li>
                    <strong>The nickname</strong> is made from the values of
                    these signals. If it is the same in both windows, a site
                    could connect the two visits by the fingerprint alone.
                  </li>
                  <li>
                    <strong>A new nickname is not full protection.</strong> When
                    only one value changes, a site can still compare the others.
                  </li>
                </ul>
              </div>
            </Section>
            <Section id="limits-heading" title="What this does not show">
              <div className="prose">
                <ul>
                  <li>
                    Protection that gives many people the same value. It looks
                    normal to a site, so our count misses it. That is why Tor
                    Browser would look worse here than it is.
                  </li>
                  <li>
                    Blocking of trackers and of cookies from other sites, and
                    the security of the browser itself. We did not test them.
                  </li>
                  <li>
                    Other systems and phones. The same browser can behave
                    differently there.
                  </li>
                </ul>
              </div>
            </Section>
            {earlier.length > 0 && (
              <Section id="earlier-heading" title="Earlier results">
                {earlier.map((measurement) => (
                  <details key={measurement.date}>
                    <summary>{formatDate(measurement.date)}</summary>
                    <MeasurementTables measurement={measurement} />
                  </details>
                ))}
              </Section>
            )}
          </Sections>
        </Wrap>
      </main>
      <Footer />
    </>
  );
}
