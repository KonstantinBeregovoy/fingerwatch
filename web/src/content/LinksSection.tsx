import { Section } from 'bereg-ds/react';

export function LinksSection() {
  return (
    <Section id="links-heading" title="Further reading">
      <div className="prose">
        <ul>
          <li>
            <a href="https://coveryourtracks.eff.org/">Cover Your Tracks</a>:
            the EFF tests how unique your browser is.
          </li>
        </ul>
      </div>
    </Section>
  );
}
