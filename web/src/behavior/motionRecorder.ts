/** Movement during one test. Speeds are in pixels per millisecond. */
export interface Motion {
  mouseSpeeds: number[];
  mouseAccelerations: number[];
  scrollSteps: number[];
  scrollSpeeds: number[];
}

/** A longer time between two events is a pause, not a movement. */
const MAX_GAP_MS = 100;

/** Enough for a long test. */
const MAX_SAMPLES = 5000;

/** Turns positions of the pointer and of the scroll into speeds. */
export function createMotionRecorder() {
  const motion: Motion = {
    mouseSpeeds: [],
    mouseAccelerations: [],
    scrollSteps: [],
    scrollSpeeds: [],
  };
  let lastMove: { x: number; y: number; time: number } | null = null;
  let lastSpeed: number | null = null;
  let lastScroll: { top: number; time: number } | null = null;

  return {
    move(x: number, y: number, time: number) {
      const gap = lastMove ? time - lastMove.time : Infinity;
      if (gap <= 0 || motion.mouseSpeeds.length >= MAX_SAMPLES) {
        return;
      }
      let speed: number | null = null;
      if (lastMove && gap <= MAX_GAP_MS) {
        speed = Math.hypot(x - lastMove.x, y - lastMove.y) / gap;
        motion.mouseSpeeds.push(speed);
        if (lastSpeed !== null) {
          motion.mouseAccelerations.push(Math.abs(speed - lastSpeed) / gap);
        }
      }
      lastSpeed = speed;
      lastMove = { x, y, time };
    },

    scroll(top: number, time: number) {
      const gap = lastScroll ? time - lastScroll.time : Infinity;
      if (gap <= 0 || motion.scrollSteps.length >= MAX_SAMPLES) {
        return;
      }
      if (lastScroll && gap <= MAX_GAP_MS) {
        const step = Math.abs(top - lastScroll.top);
        motion.scrollSteps.push(step);
        motion.scrollSpeeds.push(step / gap);
      }
      lastScroll = { top, time };
    },

    getMotion: (): Motion => motion,
  };
}
