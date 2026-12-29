import { expect, it } from 'vitest';
import { createMotionRecorder } from './motionRecorder';

it('measures the speed and the acceleration of the mouse', () => {
  const recorder = createMotionRecorder();
  recorder.move(0, 0, 0);
  recorder.move(3, 4, 10);
  recorder.move(3, 24, 20);
  expect(recorder.getMotion().mouseSpeeds).toEqual([0.5, 2]);
  expect(recorder.getMotion().mouseAccelerations).toEqual([0.15]);
});

it('does not count a pause as a slow movement', () => {
  const recorder = createMotionRecorder();
  recorder.move(0, 0, 0);
  recorder.move(10, 0, 10);
  recorder.move(20, 0, 1000);
  recorder.move(30, 0, 1010);
  expect(recorder.getMotion().mouseSpeeds).toEqual([1, 1]);
  expect(recorder.getMotion().mouseAccelerations).toEqual([]);
});

it('measures the steps and the speed of the scroll', () => {
  const recorder = createMotionRecorder();
  recorder.scroll(0, 0);
  recorder.scroll(100, 50);
  recorder.scroll(60, 70);
  recorder.scroll(0, 1000);
  expect(recorder.getMotion().scrollSteps).toEqual([100, 40]);
  expect(recorder.getMotion().scrollSpeeds).toEqual([2, 2]);
});

it('ignores two events at the same time', () => {
  const recorder = createMotionRecorder();
  recorder.move(0, 0, 0);
  recorder.move(10, 0, 0);
  expect(recorder.getMotion().mouseSpeeds).toEqual([]);
});
