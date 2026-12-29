/** The window of a page or of a frame, with the built-in functions in it. */
export type Realm = Window & typeof globalThis;

/** What a changed value tells about the visitor. */
export type ValueId =
  | 'canvas'
  | 'webgl'
  | 'audio'
  | 'intl'
  | 'navigator'
  | 'hardwareConcurrency'
  | 'deviceMemory'
  | 'language'
  | 'screen'
  | 'fonts'
  | 'media-devices';

/**
 * How a replaced built-in gave itself away:
 * - `source`: its source text is a script;
 * - `wrapped`: its source text has lost the name, as in a proxy;
 * - `properties`: it has properties that a built-in function does not have;
 * - `fixed`: a plain value stands where the browser has a function;
 * - `instance`: it is set on the object itself and hides the built-in one.
 */
export type Trait = 'source' | 'wrapped' | 'properties' | 'fixed' | 'instance';

/** The same value read in several places. An absent place gave nothing. */
export interface Readings {
  page: string;
  frame?: string;
  worker?: string;
}

export type Finding =
  | { type: 'replaced'; value: ValueId; name: string; trait: Trait }
  | { type: 'different'; value: ValueId; readings: Readings };
