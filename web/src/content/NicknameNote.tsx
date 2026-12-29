import { Callout } from '../ds-candidates/Callout';

export function NicknameNote() {
  return (
    <Callout title="Did your nickname change?">
      <p>
        In Brave, Safari and Firefox it can differ or change between sessions.
        That is the browser protecting you, not a mistake in this demo.
      </p>
      <p>
        It can also change when you zoom the page, use another monitor, install
        a font from our list, or connect your first camera or microphone.
      </p>
      <p>
        The refresh rate is in the table, but not in the nickname. It may not be
        measured when another window covers this page, and power saving or
        another monitor can change it.
      </p>
    </Callout>
  );
}
