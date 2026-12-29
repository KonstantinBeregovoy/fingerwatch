import { describe, expect, it } from 'vitest';
import { normalizeRenderer } from './normalizeRenderer';

describe('normalizeRenderer', () => {
  it.each([
    [
      'ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Pro, Unspecified Version)',
      'apple m1 pro',
    ],
    [
      'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)',
      'nvidia geforce rtx 3060',
    ],
    [
      'ANGLE (NVIDIA GeForce GTX 1050 Direct3D11 vs_5_0 ps_5_0)',
      'nvidia geforce gtx 1050',
    ],
    [
      'ANGLE (Intel, Mesa Intel(R) UHD Graphics 620 (KBL GT2), OpenGL 4.6)',
      'mesa intel uhd graphics 620 (kbl gt2)',
    ],
    [
      'ANGLE (AMD, AMD Radeon RX 580 Series (polaris10, LLVM 15.0.7, DRM 3.49, 6.1.0), OpenGL 4.6)',
      'amd radeon rx 580 series',
    ],
    ['NVIDIA GeForce RTX 3060/PCIe/SSE2', 'nvidia geforce rtx 3060'],
    ['Intel Iris OpenGL Engine', 'intel iris'],
    ['NVIDIA GeForce GTX 980, or similar', 'nvidia geforce gtx 980'],
    [
      'ANGLE (NVIDIA, NVIDIA GeForce GTX 980 Direct3D11 vs_5_0 ps_5_0), or similar',
      'nvidia geforce gtx 980',
    ],
    [
      'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
      'swiftshader device (subzero)',
    ],
    [
      'ANGLE (Qualcomm, Vulkan 1.1.128 (Adreno (TM) 650 (0x06050002)), Adreno Vulkan Driver)',
      'adreno 650',
    ],
    ['Apple GPU', 'apple gpu'],
  ])('%s → %s', (renderer, model) => {
    expect(normalizeRenderer(renderer)).toBe(model);
  });

  it('gives the same model for different driver versions', () => {
    const withDriver = (version: string) =>
      `ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11-${version})`;
    expect(normalizeRenderer(withDriver('30.0.101.1191'))).toBe(
      normalizeRenderer(withDriver('31.0.101.4502')),
    );
  });
});
