import { Card } from 'bereg-ds/react';
import { useId } from 'react';
import styles from './CardList.module.css';

interface CardListProps {
  heading: string;
  items: readonly { title: string; text: string }[];
}

/** Short explanations under a check, one card each. */
export function CardList({ heading, items }: CardListProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.heading}>
        {heading}
      </h3>
      <div className="grid grid-wide">
        {items.map(({ title, text }) => (
          <Card key={title} title={title} headingLevel="h4">
            {text}
          </Card>
        ))}
      </div>
    </section>
  );
}
