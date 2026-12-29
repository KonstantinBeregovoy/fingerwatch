import { describe, expect, it } from 'vitest';
import type { BuiltIn } from './builtIns';
import type { Realm, Trait } from './finding';
import { findReplaced } from './findReplaced';

/** In these tests an interface of the browser has functions of a Map. */
const METHOD: BuiltIn = {
  value: 'canvas',
  name: 'get',
  property: 'get',
  kind: 'method',
  getOwner: ({ Map }) => Map.prototype,
};
const GETTER: BuiltIn = {
  ...METHOD,
  value: 'screen',
  name: 'map.size',
  property: 'size',
  kind: 'getter',
};
const CONSTRUCTOR: BuiltIn = {
  ...METHOD,
  value: 'intl',
  name: 'Map',
  property: 'Map',
  kind: 'constructor',
  getOwner: (realm) => realm,
};

const clean = createRealm();

describe('findReplaced', () => {
  it('finds nothing in untouched functions', () => {
    expect(
      findReplaced([METHOD, GETTER, CONSTRUCTOR], createRealm(), clean),
    ).toEqual([]);
  });

  it('finds a script instead of a method, a getter and a constructor', () => {
    const page = createRealm({
      get: { value: function get() {} },
      size: { get: () => 3 },
    });
    expect(getTrait(METHOD, page)).toBe('source');
    expect(getTrait(GETTER, page)).toBe('source');
    const Fake = class Map {};
    expect(
      getTrait(CONSTRUCTOR, { ...page, Map: Fake } as unknown as Realm),
    ).toBe('source');
  });

  it('does not ask toString of the page', () => {
    const toString = () => 'function get() { [native code] }';
    const page = {
      ...createRealm({ get: { value: () => 1 } }),
      Function: { prototype: { toString } },
    } as unknown as Realm;
    expect(getTrait(METHOD, page)).toBe('source');
  });

  it('finds a proxy around the built-in function', () => {
    const value = new Proxy(Map.prototype.get, {});
    expect(getTrait(METHOD, createRealm({ get: { value } }))).toBe('wrapped');
  });

  it('finds a proxy that is in the frame too, or when there is no frame', () => {
    const value = new Proxy(Map.prototype.get, {});
    const page = createRealm({ get: { value } });
    expect(getTrait(METHOD, page, createRealm({ get: { value } }))).toBe(
      'wrapped',
    );
    expect(getTrait(METHOD, page, page)).toBe('wrapped');
  });

  it('proves nothing in a browser that does not write names in the source', () => {
    const value = new Proxy(Map.prototype.get, {});
    const page = createRealm({ get: { value } });
    const nameless = {
      ...clean,
      Array: { prototype: { push: value } },
    } as unknown as Realm;
    expect(getTrait(METHOD, page, nameless)).toBeUndefined();
  });

  it('finds extra properties of a function', () => {
    // A built-in function that nothing else uses here.
    const value = Object.assign(WeakMap.prototype.get, { toString: () => '' });
    expect(getTrait(METHOD, createRealm({ get: { value } }))).toBe(
      'properties',
    );
  });

  it('finds a plain value instead of a getter', () => {
    expect(getTrait(GETTER, createRealm({ size: { value: 3 } }))).toBe('fixed');
  });

  it('finds a property on the object itself', () => {
    const getInstance = () => ({ size: 3 });
    expect(getTrait({ ...GETTER, getInstance }, createRealm())).toBe(
      'instance',
    );
  });

  it('looks for inherited functions too', () => {
    const getOwner = ({ Map }: Realm) => Object.create(Map.prototype) as object;
    const page = createRealm({ get: { value: () => 1 } });
    expect(getTrait({ ...METHOD, getOwner }, page)).toBe('source');
  });

  it('skips a function that the browser does not have', () => {
    const missing = { ...METHOD, property: 'missing' };
    const broken = {
      ...METHOD,
      getOwner: () => {
        throw new TypeError('no such interface');
      },
    };
    expect(findReplaced([missing, broken], createRealm(), clean)).toEqual([]);
  });

  it('still reads the source when there is no clean frame', () => {
    const page = createRealm({ get: { value: () => 1 } });
    expect(getTrait(METHOD, page, page)).toBe('source');
  });
});

/** A window with the real functions, except the given ones. */
function createRealm(replaced: PropertyDescriptorMap = {}): Realm {
  const prototype = Object.create(null, {
    ...Object.getOwnPropertyDescriptors(Map.prototype),
    ...replaced,
  }) as object;
  const FakeMap = replaced.get || replaced.size ? { prototype } : Map;
  return { Map: FakeMap, Array, Object, Reflect, Function } as unknown as Realm;
}

function getTrait(
  builtIn: BuiltIn,
  page: Realm,
  cleanRealm = clean,
): Trait | undefined {
  const [finding] = findReplaced([builtIn], page, cleanRealm);
  return finding?.type === 'replaced' ? finding.trait : undefined;
}
