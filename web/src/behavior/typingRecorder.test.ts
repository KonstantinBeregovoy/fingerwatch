import { expect, it } from 'vitest';
import { createTypingRecorder } from './typingRecorder';

/** Types one character: down, text, up. */
function type(
  recorder: ReturnType<typeof createTypingRecorder>,
  value: string,
  down: number,
  up: number,
) {
  recorder.keyDown('Key', down);
  recorder.input(value, down + 1);
  recorder.keyUp('Key', up);
}

it('keeps the times of every character', () => {
  const recorder = createTypingRecorder();
  type(recorder, 'a', 0, 80);
  type(recorder, 'ab', 200, 290);
  expect(recorder.getStrokes()).toEqual([
    { down: 0, up: 80 },
    { down: 200, up: 290 },
  ]);
});

it('understands a key that is released after the next one is pressed', () => {
  const recorder = createTypingRecorder();
  recorder.keyDown('KeyA', 0);
  recorder.input('a', 0);
  recorder.keyDown('KeyB', 50);
  recorder.input('ab', 50);
  recorder.keyUp('KeyA', 70);
  recorder.keyUp('KeyB', 120);
  expect(recorder.getStrokes()).toEqual([
    { down: 0, up: 70 },
    { down: 50, up: 120 },
  ]);
});

it('forgets a corrected mistake', () => {
  const recorder = createTypingRecorder();
  type(recorder, 'a', 0, 80);
  type(recorder, 'ax', 100, 180);
  type(recorder, 'a', 300, 380);
  type(recorder, 'ab', 500, 580);
  expect(recorder.getStrokes()).toEqual([
    { down: 0, up: 80 },
    { down: 500, up: 580 },
  ]);
});

it('keeps the other characters when a missed one is put in', () => {
  const recorder = createTypingRecorder();
  type(recorder, 'a', 0, 80);
  type(recorder, 'ac', 100, 180);
  type(recorder, 'abc', 900, 980);
  expect(recorder.getStrokes()).toEqual([
    { down: 0, up: 80 },
    { down: 900, up: 980 },
    { down: 100, up: 180 },
  ]);
  recorder.input('ac', 2000);
  expect(recorder.getStrokes()).toHaveLength(2);
});

it('has no times for a pasted text', () => {
  const recorder = createTypingRecorder();
  recorder.input('abc', 0);
  expect(recorder.getStrokes()).toEqual([null, null, null]);
});

it('uses the time of the text when a keyboard reports no keys', () => {
  const recorder = createTypingRecorder();
  recorder.input('a', 5);
  expect(recorder.getStrokes()).toEqual([{ down: 5, up: null }]);
});
