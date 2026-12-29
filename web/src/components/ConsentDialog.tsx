import { Button } from 'bereg-ds/react';
import type { ReactNode } from 'react';
import { Dialog } from '../ds-candidates/Dialog';

interface ConsentDialogProps {
  open: boolean;
  title: string;
  /** What the check collects and where it goes. */
  children: ReactNode;
  onAgree: () => void;
  /** Cancel or Esc: the check must not run. */
  onDecline: () => void;
}

/** Asks before a check that stores something about the visitor. */
export function ConsentDialog({
  open,
  title,
  children,
  onAgree,
  onDecline,
}: ConsentDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onDecline}
      title={title}
      actions={
        <>
          <Button onClick={onAgree}>Agree and run</Button>
          <Button variant="secondary" onClick={onDecline}>
            Cancel
          </Button>
        </>
      }
    >
      {children}
    </Dialog>
  );
}
