/**
 * Leaves only the GPU model from a WebGL renderer string, so driver and
 * graphics API versions do not change the fingerprint after an update.
 */
export function normalizeRenderer(renderer: string): string {
  // Firefox puts ", or similar" after the closing bracket of ANGLE.
  const name = renderer
    .toLowerCase()
    .trim()
    .replace(/, or similar$/, '');
  return unwrapAngle(name)
    .replace(/^angle metal renderer: /, '')
    .replace(/ direct3d.*$/, '')
    .replace(/\/pcie.*$/, '')
    .replace(/ opengl engine$/, '')
    .replace(/\((?:r|tm)\)/g, '')
    .replace(/\(0x[0-9a-f]+\)/g, '')
    .replace(/\([^()]*\b(?:llvm|drm)\b[^()]*\)/g, '')
    .replace(/\s+/g, ' ')
    .replace(/ \)/g, ')')
    .replace(/^vulkan [\d.]+ \((.*)\)$/, '$1')
    .trim();
}

/** "angle (vendor, renderer, api version)" → "renderer". */
function unwrapAngle(renderer: string): string {
  const inner = /^angle \((.*)\)$/.exec(renderer)?.[1];
  if (inner === undefined) {
    return renderer;
  }
  const parts = inner.split(', ');
  return parts.length < 3
    ? parts[parts.length - 1]
    : parts.slice(1, -1).join(', ');
}
