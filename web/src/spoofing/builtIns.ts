import type { Realm, ValueId } from './finding';

/** A function or a getter of the browser that gives a part of the fingerprint. */
export interface BuiltIn {
  value: ValueId;
  /** Name to show, for example "navigator.language". */
  name: string;
  property: string;
  kind: 'method' | 'getter' | 'constructor';
  /** Where the browser keeps it. Throws if the browser does not have it. */
  getOwner: (realm: Realm) => object;
  /** An object that inherits it and must not have its own one. */
  getInstance?: (realm: Realm) => object;
}

type Source = Pick<BuiltIn, 'kind' | 'getOwner' | 'getInstance'>;

function list(
  value: ValueId,
  source: Source,
  properties: readonly string[],
  prefix = '',
): BuiltIn[] {
  return properties.map((property) => ({
    value,
    name: `${prefix}${property}`,
    property,
    ...source,
  }));
}

const CANVAS: Source = {
  kind: 'method',
  getOwner: (realm) => realm.HTMLCanvasElement.prototype,
  getInstance: ({ document }) => document.createElement('canvas'),
};

const CONTEXT: Source = {
  kind: 'method',
  getOwner: (realm) => realm.CanvasRenderingContext2D.prototype,
  getInstance: ({ document }) => {
    const context = document.createElement('canvas').getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D is not available');
    }
    return context;
  },
};

const NAVIGATOR: Source = {
  kind: 'getter',
  getOwner: (realm) => realm.Navigator.prototype,
  getInstance: (realm) => realm.navigator,
};

const SCREEN: Source = {
  kind: 'getter',
  getOwner: (realm) => realm.Screen.prototype,
  getInstance: (realm) => realm.screen,
};

/** These getters are on the window itself in every browser. */
const WINDOW: Source = { kind: 'getter', getOwner: (realm) => realm };

/**
 * The built-ins behind the signals, and the two other functions that read a
 * canvas. The refresh rate is not here: it is not a part of the fingerprint.
 */
export const BUILT_INS: readonly BuiltIn[] = [
  ...list('canvas', CANVAS, ['getContext', 'toDataURL', 'toBlob']),
  ...list('canvas', CONTEXT, ['fillText', 'getImageData']),
  ...list('fonts', CONTEXT, ['measureText']),
  ...list(
    'webgl',
    {
      kind: 'method',
      getOwner: (realm) => realm.WebGLRenderingContext.prototype,
    },
    [
      'getParameter',
      'getExtension',
      'getSupportedExtensions',
      'getShaderPrecisionFormat',
      'readPixels',
    ],
  ),
  ...list('audio', { kind: 'constructor', getOwner: (realm) => realm }, [
    'OfflineAudioContext',
  ]),
  ...list(
    'audio',
    {
      kind: 'method',
      getOwner: (realm) => realm.OfflineAudioContext.prototype,
    },
    ['createOscillator', 'createDynamicsCompressor', 'startRendering'],
  ),
  ...list(
    'audio',
    { kind: 'method', getOwner: (realm) => realm.AudioBuffer.prototype },
    ['getChannelData'],
  ),
  ...list(
    'intl',
    { kind: 'constructor', getOwner: (realm) => realm.Intl },
    ['DateTimeFormat', 'NumberFormat'],
    'Intl.',
  ),
  ...list(
    'intl',
    {
      kind: 'method',
      getOwner: (realm) => realm.Intl.DateTimeFormat.prototype,
    },
    ['resolvedOptions'],
  ),
  ...list(
    'intl',
    { kind: 'getter', getOwner: (realm) => realm.Intl.NumberFormat.prototype },
    ['format'],
    'NumberFormat.',
  ),
  ...list('navigator', WINDOW, ['navigator'], 'window.'),
  ...list(
    'hardwareConcurrency',
    NAVIGATOR,
    ['hardwareConcurrency'],
    'navigator.',
  ),
  ...list('deviceMemory', NAVIGATOR, ['deviceMemory'], 'navigator.'),
  ...list('language', NAVIGATOR, ['language'], 'navigator.'),
  ...list('screen', WINDOW, ['screen', 'devicePixelRatio'], 'window.'),
  ...list('screen', SCREEN, ['width', 'height', 'colorDepth'], 'screen.'),
  ...list(
    'media-devices',
    {
      kind: 'method',
      getOwner: (realm) => realm.MediaDevices.prototype,
      getInstance: (realm) => realm.navigator.mediaDevices,
    },
    ['enumerateDevices'],
  ),
];
