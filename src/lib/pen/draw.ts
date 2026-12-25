import { along, type Pose } from './pose'
import { penMesh, STRIDE } from './model'

/** Everything a frame of the pen needs besides its pose. */
export type Look = {
  /** The colour it lies on, 0 to 1 each. It shows up in the metal and along the edges. */
  page: [number, number, number]
  /** Strength of the shadow on the page, 0 to 1. */
  shadow: number
}

export type Pen = {
  /** Fits the drawing to its canvas, in CSS pixels. */
  resize: (width: number, height: number, density: number) => void
  draw: (pose: Pose, look: Look) => void
  clear: () => void
  stop: () => void
}

/** Light comes from the top left, so shadows fall to the bottom right by this much per pixel of height. */
const FALL: [number, number] = [0.3, 0.52]

const VERTEX = `
attribute vec3 at; attribute vec3 facing; attribute vec2 kind;
uniform mat3 turn; uniform vec3 middle; uniform float len; uniform float click;
uniform vec2 view; uniform float far;
varying vec3 vAt; varying vec3 vFacing; varying vec3 vOwn; varying float vMade;
void main() {
  vec3 p = at;
  if (kind.y > 1.5) p.x -= click * 0.026;
  else if (kind.y > 0.5) p.x += (1.0 - click) * 0.034;
  vOwn = p; vMade = kind.x;
  vAt = middle + turn * ((p - vec3(0.5, 0.0, 0.0)) * len);
  vFacing = turn * facing;
  float away = far - vAt.z, near = far * 0.05, end = far * 4.0;
  vec2 off = (vAt.xy - view * 0.5) * far / (view * 0.5);
  gl_Position = vec4(off.x, -off.y, (end + near) / (end - near) * away - 2.0 * end * near / (end - near), away);
}`

/*
 * A small photo studio. Reflections look up into a dark room with one large
 * softbox, a strip, a side light and a window, or down onto the coloured page.
 */
const FRAGMENT = `
precision highp float;
uniform vec3 eye; uniform vec3 middle; uniform float len; uniform vec3 page; uniform mat3 turn;
varying vec3 vAt; varying vec3 vFacing; varying vec3 vOwn; varying float vMade;

float lamp(vec3 p, vec3 r, vec3 c, vec3 u, vec3 v, vec2 size, float blur) {
  vec3 n = cross(u, v);
  float d = dot(r, n);
  float t = dot(c - p, n) / (abs(d) < 1e-4 ? 1e-4 : d);
  if (t < 0.0) return 0.0;
  vec3 q = p + r * t - c;
  vec2 e = abs(vec2(dot(q, u), dot(q, v))) - size;
  float out_ = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
  return smoothstep(blur, -blur, out_);
}

vec3 room(vec3 p, vec3 r, float rough) {
  // p in pen lengths from its middle
  float up = r.z;
  vec3 dark = mix(vec3(0.045, 0.05, 0.065), vec3(0.36, 0.38, 0.44), smoothstep(0.98, 0.0, up));
  float blur = 0.03 + rough * 0.75;
  float key = lamp(p, r, vec3(-0.62, -1.25, 1.05), normalize(vec3(0.9, -0.42, 0.1)), normalize(vec3(0.3, 0.52, 0.8)), vec2(1.15, 0.36), blur);
  float strip = lamp(p, r, vec3(0.55, -1.7, 0.18), normalize(vec3(1.0, 0.18, 0.0)), vec3(0.0, 0.0, 1.0), vec2(1.3, 0.1), blur * 0.8);
  float side = lamp(p, r, vec3(1.5, 0.75, 0.75), normalize(vec3(-0.35, 1.0, 0.0)), normalize(vec3(-0.35, 0.0, 0.95)), vec2(0.85, 0.13), blur);
  // Seen in the barrel when the pen stands up to write
  float window = lamp(p, r, vec3(-1.36, 0.8, 0.72), normalize(vec3(0.5, 0.85, 0.0)), normalize(vec3(0.36, -0.21, 0.9)), vec2(0.8, 0.17), blur);
  vec3 above = dark + window * vec3(6.5, 6.6, 7.0) + key * vec3(9.0, 9.1, 9.3) + strip * vec3(5.0, 5.1, 5.5) + side * vec3(2.6, 2.8, 3.3);
  vec3 below = (page + 0.02) * mix(1.05, 0.5, smoothstep(0.0, -0.9, up));
  return mix(below, above, smoothstep(-0.05 - rough * 0.3, 0.05 + rough * 0.3, up));
}

void main() {
  vec3 n = normalize(vFacing);
  vec3 v = normalize(eye - vAt);
  if (dot(n, v) < 0.0) n = -n;
  vec3 p = (vAt - middle) / len;
  float nv = clamp(dot(n, v), 0.0, 1.0);
  float edge = pow(1.0 - nv, 5.0);

  bool gloss = vMade < 0.5, metal = vMade > 0.5 && vMade < 1.5;
  if (vMade > 1.5) {
    // Fine rings on the grip
    float ring = sin(vOwn.x * 330.0);
    float fade = smoothstep(0.165, 0.18, vOwn.x) * smoothstep(0.39, 0.375, vOwn.x);
    n = normalize(n + turn[0] * ring * 0.24 * fade);
  }
  vec3 r = reflect(-v, n);

  // The clip and the rings shade what is right under them
  float lid = smoothstep(0.034, 0.012, abs(vOwn.y)) * step(0.0, vOwn.z) * smoothstep(0.585, 0.63, vOwn.x) * smoothstep(0.93, 0.9, vOwn.x);
  float shade = metal ? 1.0 : 1.0 - 0.62 * lid;
  shade *= 1.0 - 0.35 * smoothstep(0.012, 0.0, abs(vOwn.x - 0.4115) - 0.009) * (metal ? 0.0 : 1.0);

  vec3 sun = normalize(vec3(-0.42, -0.72, 0.75));
  float day = max(0.0, dot(n, sun) * 0.8 + 0.2);
  vec3 colour;
  if (metal) {
    vec3 steel = vec3(0.80, 0.82, 0.86);
    vec3 f = steel + (1.0 - steel) * edge;
    colour = min(room(p, r, 0.05), vec3(3.0)) * f * 0.9;
    colour += steel * 0.03 * day;
  } else {
    vec3 blue = gloss ? vec3(0.012, 0.05, 0.9) : vec3(0.012, 0.036, 0.62);
    vec3 bounce = page * (0.5 - 0.5 * n.z) * 0.5 + vec3(0.2, 0.21, 0.26) * (0.5 + 0.5 * n.z);
    vec3 body = blue * (day * 1.5 + bounce);
    // Light that travels through the plastic and out at the edge
    body += blue * vec3(1.0, 1.6, 1.0) * pow(1.0 - nv, 2.2) * 0.35;
    float f = 0.045 + 0.75 * edge;
    colour = body * shade + room(p, r, gloss ? 0.02 : 0.42) * (gloss ? f : f * 0.5) * mix(1.0, shade, 0.7);
  }
  // Bright light rolls off instead of clipping
  colour = colour * (1.0 + colour * 0.12) / (1.0 + colour * 0.42);
  gl_FragColor = vec4(pow(clamp(colour, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`

const SHADOW_VERTEX = `
attribute vec2 at; uniform vec4 box; uniform vec2 view; varying vec2 vAt;
void main() { vAt = mix(box.xy, box.zw, at); gl_Position = vec4(vAt / view * 2.0 - 1.0, 0.0, 1.0); gl_Position.y *= -1.0; }`

/* The shadow of a rod: sharp where it touches the page, softer and fainter where it's higher. */
const SHADOW_FRAGMENT = `
precision highp float;
uniform vec4 ends; uniform vec2 heights; uniform float radius; uniform float strength; varying vec2 vAt;
float s(float x) { return 1.0 / (1.0 + exp(-clamp(x, -30.0, 30.0))); }
void main() {
  vec2 line = ends.zw - ends.xy; float size = max(length(line), 1.0); vec2 dir = line / size;
  vec2 q = vAt - ends.xy; float t = dot(q, dir), across = abs(dot(q, vec2(-dir.y, dir.x)));
  float u = clamp(t / size, 0.0, 1.0);
  float high = mix(heights.x, heights.y, u);
  float blur = 1.5 + high * 0.085;
  float wide = radius * smoothstep(-0.01, 0.17, u) + 1.0;
  float a = s((across + wide) / blur) - s((across - wide) / blur);
  a *= s(t / blur) * s((size - t) / blur);
  a *= strength * 0.5 / (1.0 + high * 0.0022);
  gl_FragColor = vec4(vec3(0.01, 0.01, 0.06) * a, a);
}`

function program(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const made = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
    gl.attachShader(made, shader)
  }
  gl.linkProgram(made)
  const at: Record<string, WebGLUniformLocation | null> = {}
  return { made, use: () => gl.useProgram(made), u: (name: string) => (at[name] ??= gl.getUniformLocation(made, name)) }
}

const linear = (c: number) => Math.pow(c, 2.2)

/** Draws the pen on a see-through canvas, or returns null without WebGL. */
export function createPen(canvas: HTMLCanvasElement): Pen | null {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false })
  if (!gl) return null

  const body = program(gl, VERTEX, FRAGMENT)
  const dark = program(gl, SHADOW_VERTEX, SHADOW_FRAGMENT)
  const { corners, faces } = penMesh()
  const cornerBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer)
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW)
  const faceBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faceBuffer)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW)
  const square = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, square)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)

  const slots = { at: gl.getAttribLocation(body.made, 'at'), facing: gl.getAttribLocation(body.made, 'facing'), kind: gl.getAttribLocation(body.made, 'kind'), square: gl.getAttribLocation(dark.made, 'at') }
  gl.clearColor(0, 0, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.depthFunc(gl.LEQUAL)

  let [width, height] = [1, 1]
  const wipe = () => gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

  return {
    resize(w, h, density) {
      ;[width, height] = [w, h]
      canvas.width = Math.round(w * density)
      canvas.height = Math.round(h * density)
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    clear: wipe,
    draw(pose, look) {
      wipe()
      const { x, y, z, len, turn, tilt, spin, click } = pose
      const far = 2.1 * Math.max(width, height)
      const [dx, dy, dz] = along(pose)

      if (look.shadow > 0.01) {
        const half = len / 2
        const [zTip, zEnd] = [Math.max(0, z - dz * half), Math.max(0, z + dz * half)]
        const ends = [x - dx * half + FALL[0] * zTip, y - dy * half + FALL[1] * zTip, x + dx * half + FALL[0] * zEnd, y + dy * half + FALL[1] * zEnd]
        const room = len * 0.1 + Math.max(zTip, zEnd) * 0.6 + 12
        dark.use()
        gl.disable(gl.DEPTH_TEST)
        gl.bindBuffer(gl.ARRAY_BUFFER, square)
        gl.enableVertexAttribArray(slots.square)
        gl.vertexAttribPointer(slots.square, 2, gl.FLOAT, false, 0, 0)
        gl.uniform4f(dark.u('box'), Math.min(ends[0], ends[2]) - room, Math.min(ends[1], ends[3]) - room, Math.max(ends[0], ends[2]) + room, Math.max(ends[1], ends[3]) + room)
        gl.uniform2f(dark.u('view'), width, height)
        gl.uniform4f(dark.u('ends'), ends[0], ends[1], ends[2], ends[3])
        gl.uniform2f(dark.u('heights'), zTip, zEnd)
        gl.uniform1f(dark.u('radius'), len * 0.058)
        gl.uniform1f(dark.u('strength'), look.shadow)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }

      body.use()
      gl.enable(gl.DEPTH_TEST)
      gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer)
      for (const [slot, size, from] of [[slots.at, 3, 0], [slots.facing, 3, 3], [slots.kind, 2, 6]]) {
        gl.enableVertexAttribArray(slot)
        gl.vertexAttribPointer(slot, size, gl.FLOAT, false, STRIDE * 4, from * 4)
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faceBuffer)
      // Roll around its own length, raise the button end, then turn on the page.
      const [ca, sa, ct, st, cr, sr] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt), Math.cos(spin), Math.sin(spin)]
      gl.uniformMatrix3fv(body.u('turn'), false, [
        ca * ct, sa * ct, st,
        -sa * cr - ca * st * sr, ca * cr - sa * st * sr, ct * sr,
        sa * sr - ca * st * cr, -ca * sr - sa * st * cr, ct * cr,
      ])
      gl.uniform3f(body.u('middle'), x, y, z)
      gl.uniform1f(body.u('len'), len)
      gl.uniform1f(body.u('click'), click)
      gl.uniform2f(body.u('view'), width, height)
      gl.uniform1f(body.u('far'), far)
      gl.uniform3f(body.u('eye'), width / 2, height / 2, far)
      gl.uniform3f(body.u('page'), linear(look.page[0]), linear(look.page[1]), linear(look.page[2]))
      gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0)
    },
    stop() {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
