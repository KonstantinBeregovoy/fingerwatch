import type { BuiltIn } from './builtIns';
import type { Finding, Realm, Trait } from './finding';

/** What every browser answers instead of the source of its own function. */
const NATIVE_SOURCE = /^function [^{]*\{\s*\[native code\]\s*\}$/;

/** A built-in function has only these. A constructor has more. */
const NATIVE_KEYS: ReadonlySet<string | symbol> = new Set(['length', 'name']);

/**
 * Finds the built-ins of the page that are no longer the browser's own.
 * `clean` is the window of a fresh frame: its helpers are asked, because a
 * script can also replace the ones of the page. Without a frame it is the page.
 */
export function findReplaced(
  builtIns: readonly BuiltIn[],
  page: Realm,
  clean: Realm,
): Finding[] {
  return builtIns.flatMap((builtIn): Finding[] => {
    const trait = getTraitSafely(builtIn, page, clean);
    const { value, name } = builtIn;
    return trait ? [{ type: 'replaced', value, name, trait }] : [];
  });
}

/** A browser without this function, or an error in it, proves nothing. */
function getTraitSafely(
  builtIn: BuiltIn,
  page: Realm,
  clean: Realm,
): Trait | undefined {
  try {
    return getTrait(builtIn, page, clean);
  } catch {
    return undefined;
  }
}

function getTrait(
  builtIn: BuiltIn,
  page: Realm,
  clean: Realm,
): Trait | undefined {
  const { property, kind, getOwner } = builtIn;
  const descriptor = findDescriptor(getOwner(page), property, clean);
  if (!descriptor) {
    return undefined;
  }
  const current = getFunction(descriptor, kind);
  if (!current) {
    return 'fixed';
  }
  const source = readSource(current, clean);
  if (!NATIVE_SOURCE.test(source)) {
    return 'source';
  }
  if (!source.includes(property) && hasNamesInSource(kind, clean)) {
    return 'wrapped';
  }
  if (
    kind !== 'constructor' &&
    clean.Reflect.ownKeys(current).some((key) => !NATIVE_KEYS.has(key))
  ) {
    return 'properties';
  }
  return hasOwnOnInstance(builtIn, page, clean) ? 'instance' : undefined;
}

function hasOwnOnInstance(
  { property, getInstance }: BuiltIn,
  page: Realm,
  clean: Realm,
): boolean {
  if (!getInstance) {
    return false;
  }
  return (
    clean.Object.getOwnPropertyDescriptor(getInstance(page), property) !==
    undefined
  );
}

/** Some built-ins are inherited, so it looks through the whole chain. */
function findDescriptor(
  owner: object,
  property: string,
  { Object }: Realm,
): PropertyDescriptor | undefined {
  let current: object | null = owner;
  while (current) {
    const descriptor = Object.getOwnPropertyDescriptor(current, property);
    if (descriptor) {
      return descriptor;
    }
    current = Object.getPrototypeOf(current) as object | null;
  }
  return undefined;
}

function getFunction(
  descriptor: PropertyDescriptor,
  kind: BuiltIn['kind'],
): object | undefined {
  const current: unknown =
    kind === 'getter' ? descriptor.get : descriptor.value;
  return typeof current === 'function' ? current : undefined;
}

function readSource(target: object, { Function }: Realm): string {
  return Function.prototype.toString.call(target);
}

/**
 * Whether this browser writes the name of a built-in function into its source.
 * It asks functions that have nothing to do with a fingerprint. The same
 * function in the frame is no help: an extension can wrap it there too.
 */
function hasNamesInSource(kind: BuiltIn['kind'], clean: Realm): boolean {
  const [owner, property] =
    kind === 'getter'
      ? [clean.Map.prototype, 'size']
      : [clean.Array.prototype, 'push'];
  const descriptor = findDescriptor(owner, property, clean);
  const known = descriptor && getFunction(descriptor, kind);
  return known !== undefined && readSource(known, clean).includes(property);
}
