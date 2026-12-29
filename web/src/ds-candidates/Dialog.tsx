// кандидат в Bereg DS
import { cx } from 'bereg-ds/react';
import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import './Dialog.css';

interface DialogProps {
  open: boolean;
  /** Esc was pressed. Set `open` to false here. */
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Buttons under the text. The first one gets the focus, unless the text has a link or is too long for the screen: then it is the title. */
  actions: ReactNode;
  className?: string;
}

/**
 * Modal window. The native element keeps the focus inside, closes on Esc and
 * returns the focus. Keep it mounted and switch `open`, or the focus is lost.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  actions,
  className,
}: DialogProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open) {
      dialog?.showModal();
      // The focus on a button scrolls a long text to its end. Start from the top.
      const title = titleRef.current;
      if (dialog && title && dialog.scrollHeight > dialog.clientHeight) {
        // Only now: earlier it would take the focus in short windows too.
        title.tabIndex = -1;
        title.focus();
        dialog.scrollTop = 0;
      }
    }
    return () => dialog?.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={cx('dialog', className)}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClose={(event) => {
        // The event comes late: also after a button has set `open` to false,
        // or when the window is already open again.
        if (open && !event.currentTarget.open) {
          onClose();
        }
      }}
    >
      <h2 ref={titleRef} id={`${id}-title`} className="text-h3 dialog-title">
        {title}
      </h2>
      <div id={`${id}-text`} className="dialog-text">
        {children}
      </div>
      <div className="dialog-actions">{actions}</div>
    </dialog>
  );
}
