import { Facts, Section } from 'bereg-ds/react';
import styles from './EntropySection.module.css';

const EXAMPLES = [
  { value: '2 bits', label: 'shared by 1 in 4 people' },
  { value: '5 bits', label: 'shared by 1 in 32 people' },
  { value: '9 bits', label: 'shared by 1 in 512 people' },
  { value: '16 bits', label: 'shared by about 1 in 65,000' },
];

export function EntropySection() {
  return (
    <Section id="entropy-heading" title="Entropy">
      <div className="prose">
        <p>
          How much a detail tells about you is measured in bits:{' '}
          <code>log₂(1/p)</code>, where <code>p</code> is the share of people
          who have the same detail. The rarer it is, the more it gives away.
        </p>
      </div>
      <Facts label="Examples" items={EXAMPLES} className={styles.facts} />
      <div className="prose">
        <p>
          Bits of independent details add up. Together, a 5-bit detail and a
          9-bit detail give 14 bits: about 1 in 16,000 people. That is why a few
          ordinary details are enough: around 16 bits can single out one person
          in a town of 65,000.
        </p>
        <p>
          Real details are often connected. For example, the graphics card says
          a lot about the operating system. So the real total is lower than the
          simple sum.
        </p>
      </div>
    </Section>
  );
}
