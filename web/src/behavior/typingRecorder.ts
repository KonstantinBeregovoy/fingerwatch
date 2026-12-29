/** One typed character. `up` is null if the release of the key was not seen. */
export interface Stroke {
  down: number;
  up: number | null;
}

/**
 * Remembers when every character of a text was typed. It keeps no text apart
 * from the current one, and the caller sends only times.
 */
export function createTypingRecorder() {
  let text = '';
  /** One item per character. `null`: pasted or put in by the browser. */
  let strokes: (Stroke | null)[] = [];
  let pressed: { code: string; time: number } | null = null;
  const held = new Map<string, Stroke>();

  return {
    keyDown(code: string, time: number) {
      pressed = { code, time };
    },

    /** Call it with the whole new text after every change. */
    input(value: string, time: number) {
      const start = getCommonStart(text, value);
      const end = getCommonEnd(text.slice(start), value.slice(start));
      const added: (Stroke | null)[] = [];
      if (value.length === start + end + 1) {
        // Some touch keyboards report no key before the text.
        const stroke: Stroke = { down: pressed?.time ?? time, up: null };
        added.push(stroke);
        if (pressed) {
          held.set(pressed.code, stroke);
        }
      } else {
        added.push(...Array<null>(value.length - start - end).fill(null));
      }
      // A corrected mistake does not touch the characters around it.
      strokes = [
        ...strokes.slice(0, start),
        ...added,
        ...strokes.slice(text.length - end),
      ];
      text = value;
      pressed = null;
    },

    keyUp(code: string, time: number) {
      const stroke = held.get(code);
      if (stroke) {
        stroke.up = time;
        held.delete(code);
      }
    },

    getStrokes: (): readonly (Stroke | null)[] => strokes,
  };
}

function getCommonStart(a: string, b: string): number {
  let length = 0;
  while (length < a.length && a[length] === b[length]) {
    length++;
  }
  return length;
}

function getCommonEnd(a: string, b: string): number {
  let length = 0;
  while (length < a.length && a.at(-1 - length) === b.at(-1 - length)) {
    length++;
  }
  return length;
}
