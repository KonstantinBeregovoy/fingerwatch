import { Button, Field, TextInput } from 'bereg-ds/react';
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { getVector, PHRASE } from '../behavior/getVector';
import { createMotionRecorder } from '../behavior/motionRecorder';
import { createTypingRecorder } from '../behavior/typingRecorder';
import styles from './BehaviorTest.module.css';

interface BehaviorTestProps {
  isRunning: boolean;
  /** Only if the visitor has just asked for the test: it moves the focus. */
  focusOnMount?: boolean;
  /** Resolves with false if the same try has to be sent again. */
  onFinish: (vector: number[]) => Promise<boolean>;
}

/** Less than this share of the keys means that the text was not typed. */
const MIN_TYPED_SHARE = 0.8;

const createRecorders = () => ({
  typing: createTypingRecorder(),
  motion: createMotionRecorder(),
});

/** Text to scroll through while the movement is measured. */
const FACTS = [
  'Move the mouse over this box and scroll it to the end.',
  'Some banks watch the typing rhythm to notice that somebody else uses an account.',
  'A mouse wheel scrolls in steps, a touchpad scrolls smoothly. A script can tell them apart.',
  'Some sites record how visitors move the mouse and scroll, and replay it later like a video.',
  'Your rhythm also depends on the keyboard and on how tired you are, so it never repeats exactly.',
  'This is the end. Now press “Compare”.',
];

/** The phrase to type and the box to move over. Nothing is sent from here. */
export function BehaviorTest({
  isRunning,
  focusOnMount = false,
  onFinish,
}: BehaviorTestProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const recorders = useRef(createRecorders());
  const formRef = useRef<HTMLFormElement>(null);
  const boxLabelId = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  // TextInput of the design system takes no ref.
  const focusInput = () => formRef.current?.querySelector('input')?.focus();

  useEffect(() => {
    if (focusOnMount) {
      focusInput();
    }
  }, [focusOnMount]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isRunning) {
      return;
    }
    const problem = getProblem();
    setError(problem);
    if (problem) {
      focusInput();
      return;
    }
    const { typing, motion } = recorders.current;
    const vector = getVector(typing.getStrokes(), motion.getMotion());
    if (!(await onFinish(vector))) {
      return;
    }
    recorders.current = createRecorders();
    setText('');
    boxRef.current?.scrollTo({ top: 0 });
  }

  function getProblem(): string | undefined {
    if (text.trimEnd().toLowerCase() !== PHRASE) {
      return `Type exactly: ${PHRASE}`;
    }
    const strokes = recorders.current.typing
      .getStrokes()
      .slice(0, PHRASE.length);
    const typed = strokes.filter((stroke) => stroke !== null);
    return typed.length < PHRASE.length * MIN_TYPED_SHARE
      ? 'Clear the field and type the phrase letter by letter, without pasting or suggestions: the check measures the rhythm.'
      : undefined;
  }

  return (
    <form
      ref={formRef}
      className={styles.test}
      onSubmit={(event) => void handleSubmit(event)}
    >
      <Field
        label={
          <>
            1. Type: <strong>{PHRASE}</strong>
          </>
        }
        hint="At your usual speed. You can correct mistakes."
        error={error}
      >
        <TextInput
          value={text}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onKeyDown={({ nativeEvent: { code, repeat, timeStamp } }) => {
            if (!repeat) {
              recorders.current.typing.keyDown(code, timeStamp);
            }
          }}
          onKeyUp={({ nativeEvent: { code, timeStamp } }) =>
            recorders.current.typing.keyUp(code, timeStamp)
          }
          onChange={({ target, nativeEvent }) => {
            recorders.current.typing.input(target.value, nativeEvent.timeStamp);
            setText(target.value);
          }}
        />
      </Field>
      <div>
        <p id={boxLabelId} className={styles.label}>
          2. Move the mouse over the box and scroll it
        </p>
        <div
          ref={boxRef}
          className={styles.box}
          role="region"
          aria-labelledby={boxLabelId}
          tabIndex={0}
          onPointerMove={({ clientX, clientY, timeStamp }) =>
            recorders.current.motion.move(clientX, clientY, timeStamp)
          }
          onScroll={({ currentTarget, timeStamp }) =>
            recorders.current.motion.scroll(currentTarget.scrollTop, timeStamp)
          }
        >
          {FACTS.map((fact) => (
            <p key={fact}>{fact}</p>
          ))}
        </div>
      </div>
      <Button type="submit" aria-disabled={isRunning} className={styles.submit}>
        Compare
      </Button>
    </form>
  );
}
