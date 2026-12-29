import { Section } from 'bereg-ds/react';

export function AboutSection() {
  return (
    <Section id="about-heading" title="What is fingerprinting">
      <div className="prose">
        <p>
          A cookie is a label that a site leaves in your browser. You can delete
          it. A fingerprint needs no label: the site looks at details that your
          browser gives to every page.
        </p>
        <p>
          Each detail alone is common. Together they can be rare enough to
          recognize you on your next visit, even after you clear cookies or open
          a private window.
        </p>
        <p>
          Reading these details needs no permission, and most browsers do not
          tell you when it happens.
        </p>
      </div>
    </Section>
  );
}
