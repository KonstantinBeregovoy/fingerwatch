import { Callout } from '../ds-candidates/Callout';

/** The try was not compared, but the server may have saved it. */
export function BehaviorFailed() {
  return (
    <Callout title="The check could not finish">
      <p>
        The page did not get a usable answer from the server. Check your
        connection and press “Compare” again. After many tries in a row, wait a
        minute first.
      </p>
    </Callout>
  );
}
