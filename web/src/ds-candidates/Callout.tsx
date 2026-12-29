// кандидат в Bereg DS
import { cx } from 'bereg-ds/react';
import type { HTMLAttributes, ReactNode } from 'react';
import './Callout.css';

type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  title?: ReactNode;
};

/** Highlighted note next to the main text: a tip or an explanation. Put the text in <p>. */
export function Callout({ title, className, children, ...rest }: CalloutProps) {
  return (
    <div role="note" className={cx('callout', className)} {...rest}>
      {title && <p className="callout-title">{title}</p>}
      {children}
    </div>
  );
}
