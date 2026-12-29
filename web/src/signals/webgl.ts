import { normalizeRenderer } from './normalizeRenderer';
import { createSignal } from './signal';

const SIZE = 64;

const LIMITS = [
  'ALIASED_LINE_WIDTH_RANGE',
  'ALIASED_POINT_SIZE_RANGE',
  'MAX_COMBINED_TEXTURE_IMAGE_UNITS',
  'MAX_CUBE_MAP_TEXTURE_SIZE',
  'MAX_FRAGMENT_UNIFORM_VECTORS',
  'MAX_RENDERBUFFER_SIZE',
  'MAX_TEXTURE_IMAGE_UNITS',
  'MAX_TEXTURE_SIZE',
  'MAX_VARYING_VECTORS',
  'MAX_VERTEX_ATTRIBS',
  'MAX_VERTEX_TEXTURE_IMAGE_UNITS',
  'MAX_VERTEX_UNIFORM_VECTORS',
  'MAX_VIEWPORT_DIMS',
] as const;

const SHADERS = ['VERTEX_SHADER', 'FRAGMENT_SHADER'] as const;

const PRECISIONS = [
  'LOW_FLOAT',
  'MEDIUM_FLOAT',
  'HIGH_FLOAT',
  'LOW_INT',
  'MEDIUM_INT',
  'HIGH_INT',
] as const;

const VERTEX_SOURCE = `
attribute vec2 position;
varying vec2 point;
void main() {
  point = position;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT_SOURCE = `
precision mediump float;
varying vec2 point;
void main() {
  gl_FragColor = vec4(sin(point * 7.3) * 0.5 + 0.5, fract(point.x * point.y * 9.7), 1.0);
}`;

/** Reads what the GPU and its driver tell about themselves and how they draw. */
function readWebgl() {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const gl = canvas.getContext('webgl');
  if (!gl) {
    throw new Error('WebGL is not available');
  }
  try {
    return {
      ...readGpu(gl),
      extensions: (gl.getSupportedExtensions() ?? []).sort(),
      limits: Object.fromEntries(
        LIMITS.map((name) => [name, gl.getParameter(gl[name]) as unknown]),
      ),
      precision: readPrecision(gl),
      pixels: drawTriangle(gl),
    };
  } finally {
    // Browsers limit the number of live contexts, so free this one right away.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

function readGpu(gl: WebGLRenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const vendor: unknown = gl.getParameter(
    info ? info.UNMASKED_VENDOR_WEBGL : gl.VENDOR,
  );
  const renderer: unknown = gl.getParameter(
    info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER,
  );
  return {
    vendor: String(vendor).toLowerCase().trim(),
    renderer: normalizeRenderer(String(renderer)),
  };
}

function readPrecision(gl: WebGLRenderingContext) {
  return Object.fromEntries(
    SHADERS.flatMap((shader) =>
      PRECISIONS.map((precision) => {
        const format = gl.getShaderPrecisionFormat(gl[shader], gl[precision]);
        return [
          `${shader}.${precision}`,
          format && [format.rangeMin, format.rangeMax, format.precision],
        ];
      }),
    ),
  );
}

function drawTriangle(gl: WebGLRenderingContext): Uint8Array {
  const program = gl.createProgram();
  gl.attachShader(program, compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE));
  gl.attachShader(
    program,
    compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCE),
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error('WebGL program did not link');
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-0.9, -0.8, 0.85, -0.6, 0.1, 0.9]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  const pixels = new Uint8Array(SIZE * SIZE * 4);
  gl.readPixels(0, 0, SIZE, SIZE, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  return pixels;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: GLenum,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('WebGL shader was not created');
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error('WebGL shader did not compile');
  }
  return shader;
}

export const webglSignal = createSignal('webgl', 'WebGL', readWebgl);
