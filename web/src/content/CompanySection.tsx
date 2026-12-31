import { Section } from 'bereg-ds/react';
import { EMAIL } from './email';
import { CardList } from './CardList';

const SUBJECT = 'Website check';

const BENEFITS = [
  {
    title: 'Know what your vendors run',
    text: 'Ads, analytics, chat and anti-fraud scripts load code that you did not write. The report shows which of them read signals used for fingerprinting, and from which domain.',
  },
  {
    title: 'See what starts before consent',
    text: 'The page is checked before anyone presses a button in the cookie banner. You see what is already running at that moment.',
  },
  {
    title: 'Compare the page with your policy',
    text: 'Your privacy team gets a list of facts to compare with the privacy policy and the contracts with vendors.',
  },
  {
    title: 'Find session recording',
    text: 'Scripts of known services that can record visits are listed too, so you can decide on which pages they belong.',
  },
  {
    title: 'Give developers a clear task',
    text: 'For each signal there is the script that asked for it, when it can be found out. No need to search the whole site for it.',
  },
] as const;

/** An offer for companies: the check of their website and what it gives. */
export function CompanySection() {
  return (
    <Section id="companies-heading" title="For companies: check your website">
      <div className="prose">
        <p>
          Do you know what the scripts on your website read about your visitors?
          A cookie scan may not show it: fingerprinting can work without
          cookies. I check your live pages and send you a report in plain words.
        </p>
      </div>
      <CardList heading="How it helps" items={BENEFITS} />
      <div className="prose">
        <h3>How it works</h3>
        <ol>
          <li>You send the addresses of the pages that matter to you.</li>
          <li>We agree on the pages, the time and the price.</li>
          <li>
            I open them in a clean browser, as a new visitor would. You do not
            install anything or give access to your code.
          </li>
          <li>
            You get the report: what was noticed, which script did it, and
            whether it comes from your domain or from another one.
          </li>
        </ol>
        <p>
          The report shows signs, not proof of tracking: protection against bots
          can read the same signals. It is a technical check, not legal advice.
        </p>
      </div>
      <p>
        <a
          className="btn btn-primary"
          href={`mailto:${EMAIL}?subject=${encodeURIComponent(SUBJECT)}`}
        >
          Ask for a check
        </a>
      </p>
      <p className="text-small">Or write to {EMAIL}.</p>
    </Section>
  );
}
