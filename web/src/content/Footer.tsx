import { SiteFooter } from 'bereg-ds/react';

const EMAIL = 'contact-trace@bereg.dev';

export function Footer() {
  return (
    <SiteFooter>
      <span>© 2026 Konstantin Beregovoy</span>
      <span>
        <a href="https://bereg.dev/">Portfolio</a> ·{' '}
        <a href="https://www.linkedin.com/in/konstantin-beregovoy/" rel="me">
          LinkedIn
        </a>{' '}
        ·{' '}
        <a href="https://github.com/KonstantinBeregovoy" rel="me">
          GitHub
        </a>{' '}
        · <a href={`mailto:${EMAIL}`}>Email</a> ·{' '}
        <a href="/fingerwatch/privacy/">Fingerwatch privacy policy</a>
      </span>
    </SiteFooter>
  );
}
