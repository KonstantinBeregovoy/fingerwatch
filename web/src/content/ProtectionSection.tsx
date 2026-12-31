import { Section } from 'bereg-ds/react';

export function ProtectionSection() {
  return (
    <Section id="protection-heading" title="How to protect yourself">
      <div className="prose">
        <p>
          There are two ways to resist: add noise, so the fingerprint keeps
          changing, or make many people look the same.
        </p>
        <ul>
          <li>
            <strong>Brave</strong> adds small random changes to the values, so
            your fingerprint is different for each site and session.
          </li>
          <li>
            <strong>Tor Browser and Mullvad Browser</strong> make their users
            look as similar as possible.
          </li>
          <li>
            <strong>Firefox</strong> protects partially. Its{' '}
            <code>resistFingerprinting</code> setting goes further, inside the
            browser engine, but it can break some sites.
          </li>
          <li>
            <strong>Safari</strong> protects partially.
          </li>
          <li>
            <strong>Chrome and Edge</strong> do not hide or change these
            signals. Edge blocks some known tracking scripts.
          </li>
          <li>
            <strong>Extensions such as JShelter</strong> help less. They can
            break sites, and a rare extension can itself make you easier to
            recognize.
          </li>
        </ul>
        <p>
          In general, protection built into the browser engine is stronger than
          an extension.
        </p>
        <p>
          See <a href="/browsers/">what we measured in different browsers</a>,
          in normal and private windows.
        </p>
      </div>
    </Section>
  );
}
