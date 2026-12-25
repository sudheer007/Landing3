import { SHAPE_STYLE, shapePoints, type ShapeName } from './shapes'

/**
 * Draws the light field: thousands of points that travel from one shape to the
 * next. Plain WebGL, no library. All the movement happens in the vertex shader,
 * so the page only sends a few numbers per frame.
 */

export type Frame = {
  from: ShapeName
  to: ShapeName
  /** 0 is all `from`, 1 is all `to`. */
  mix: number
  /** Seconds. Freeze it to freeze the picture. */
  time: number
  /** Centre of the shape in the canvas, -1 to 1 each way, y up. */
  x: number
  y: number
  /** Half the height of the shape, in CSS pixels. */
  radius: number
  /** 0 to 1: turns all the light warm. */
  dawn?: number
  /** 0 to 1: overall brightness. */
  light?: number
  /** Pointer position in the canvas, -1 to 1, y up, and how strongly it pushes. */
  pointer?: { x: number; y: number; force: number }
}

const VERTEX = `
precision highp float;
attribute vec4 aFrom, aTo, aSeed;
uniform mat3 uFromTurn, uToTurn;
uniform float uFromMotion, uToMotion, uMix, uTime, uDawn, uLight, uDot;
uniform vec2 uCentre, uSpan;
uniform vec3 uPointer;
varying vec4 vLight;

const vec3 LOGO  = vec3(0.06, 0.40, 1.00);
const vec3 ICE   = vec3(0.62, 0.86, 1.00);
const vec3 CORAL = vec3(1.00, 0.36, 0.22);
const vec3 PEACH = vec3(1.00, 0.74, 0.42);

// Moves a resting point the way its shape moves.
vec3 live(vec3 p, float motion) {
  if (motion > 2.5) {
    float h = sin(p.x * 1.7 + uTime * .45) * cos(p.z * 1.9 - uTime * .3) * .26
            + sin(p.x * 3.9 - p.z * 2.3 + uTime * .7) * .09
            + sin(p.z * 5.1 + p.x * .8 - uTime * .5) * .05;
    return p + vec3(0., h, 0.);
  }
  if (motion > 1.5) {
    p.y *= .72 + .34 * sin(uTime * 2.1 + p.x * 9. + p.z * 3.);
    return p;
  }
  if (motion > .5) {
    float r = length(p);
    float n = sin(p.x * 2.6 + uTime * .37 + 1.8 * sin(p.y * 2.2 + uTime * .21))
            * cos(p.z * 2.4 - uTime * .29 + 1.4 * sin(p.x * 1.9 - uTime * .17));
    float ripple = sin(p.y * 9. - uTime * .8 + 3. * n) * .012;
    return p * (1. + (n * .055 + ripple) * smoothstep(.45, 1., r));
  }
  return p;
}

void main() {
  // Every point leaves at its own moment, so shapes pour rather than jump.
  float wait = aSeed.x * .5;
  float m = smoothstep(0., 1., clamp((uMix - wait) / .5, 0., 1.));
  vec3 a = uFromTurn * live(aFrom.xyz, uFromMotion);
  vec3 b = uToTurn * live(aTo.xyz, uToMotion);
  vec3 p = mix(a, b, m);

  float flight = sin(3.14159 * m);
  p += flight * (.10 + .34 * aSeed.w * aSeed.w) * vec3(
    sin(aSeed.y * 6.283 + p.y * 3.1),
    cos(aSeed.z * 6.283 + p.x * 2.7),
    sin(aSeed.w * 6.283 + p.x * 2.1));
  p += .007 * vec3(sin(uTime * .9 + aSeed.y * 40.), cos(uTime * .8 + aSeed.z * 40.), 0.);

  float near = 3.4 / (3.4 - p.z);
  vec2 at = uCentre + p.xy * near * uSpan;

  // The pointer parts the light like a hand in water.
  vec2 away = (at - uPointer.xy) / uSpan;
  float d = length(away);
  at += (away / max(d, .001)) * uSpan * uPointer.z * .16 * exp(-d * d * 9.);

  float warm = mix(aFrom.w, aTo.w, m);
  // Raw intelligence catches first light on one side.
  vec3 lit = vec3(.62, -.50, .60);
  warm += smoothstep(.52, 1., dot(normalize(a + .0001), lit)) * (1. - m) * step(.5, uFromMotion) * step(uFromMotion, 1.5) * step(.7, length(aFrom.xyz)) * .9;
  warm += smoothstep(.52, 1., dot(normalize(b + .0001), lit)) * m * step(.5, uToMotion) * step(uToMotion, 1.5) * step(.7, length(aTo.xyz)) * .9;
  warm = clamp(max(warm, uDawn), 0., 1.);

  vec3 cool = mix(LOGO, ICE, aSeed.z * aSeed.z * .9 + flight * .25);
  vec3 gold = mix(CORAL, PEACH, .15 + .85 * aSeed.w);
  float depth = smoothstep(-1.3, 1.1, p.z);
  float twinkle = .78 + .22 * sin(uTime * 1.7 + aSeed.y * 60.);
  // A few points are big and faint. They read as glow.
  float halo = step(.975, aSeed.y);
  float strength = (.34 + .9 * depth) * twinkle * mix(1., .12, halo);
  // The edge of the sphere glows, like air around a planet.
  float ball = mix(step(.5, uFromMotion) * step(uFromMotion, 1.5) * step(.7, length(aFrom.xyz)),
                   step(.5, uToMotion) * step(uToMotion, 1.5) * step(.7, length(aTo.xyz)), m);
  float rim = 1. - abs(normalize(p + .0001).z);
  strength *= 1. + ball * (2.6 * rim * rim * rim - .25);
  vLight = vec4(mix(cool, gold, warm), strength * uLight * (1.05 + .3 * warm));

  gl_Position = vec4(at, 0., 1.);
  gl_PointSize = uDot * near * (.75 + 1.1 * aSeed.w * aSeed.w * aSeed.w) * mix(1., 9., halo);
}`

const FRAGMENT = `
precision mediump float;
varying vec4 vLight;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float a = 1. - smoothstep(.15, 1., r);
  vec3 c = vLight.rgb * vLight.a * a;
  // Alpha follows brightness: the light adds to the page behind it.
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}`

function turn(pitch: number, yaw: number): Float32Array {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
  // Yaw first, then pitch. Column-major.
  return new Float32Array([cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy])
}

const UNIFORMS = [
  'uFromTurn', 'uToTurn', 'uFromMotion', 'uToMotion', 'uMix', 'uTime', 'uDawn', 'uLight', 'uDot', 'uCentre', 'uSpan', 'uPointer',
] as const

export class ParticleEngine {
  private gl: WebGLRenderingContext
  private program: WebGLProgram
  private buffers = new Map<ShapeName, WebGLBuffer>()
  private seeds: WebGLBuffer
  private at: Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>
  /** Points drawn. Lower it on slow devices. */
  drawn: number

  /** Null when the browser has no WebGL: the page works without the picture. */
  static create(canvas: HTMLCanvasElement, count: number): ParticleEngine | null {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
    if (!gl) return null
    try {
      return new ParticleEngine(gl, count)
    } catch {
      return null
    }
  }

  private constructor(gl: WebGLRenderingContext, private count: number) {
    this.gl = gl
    this.drawn = count
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader')
      return shader
    }
    const program = gl.createProgram()!
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    ;['aFrom', 'aTo', 'aSeed'].forEach((name, i) => gl.bindAttribLocation(program, i, name))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link')
    gl.useProgram(program)
    this.program = program
    this.at = Object.fromEntries(UNIFORMS.map((u) => [u, gl.getUniformLocation(program, u)])) as typeof this.at

    const seeds = new Float32Array(count * 4)
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random()
    this.seeds = this.upload(seeds)
    ;[0, 1, 2].forEach((i) => gl.enableVertexAttribArray(i))
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
  }

  private upload(data: Float32Array): WebGLBuffer {
    const buffer = this.gl.createBuffer()!
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer)
    this.gl.bufferData(this.gl.ARRAY_BUFFER, data, this.gl.STATIC_DRAW)
    return buffer
  }

  /** Builds a shape ahead of time, so the first scroll to it doesn't stutter. */
  prepare(name: ShapeName): WebGLBuffer {
    let buffer = this.buffers.get(name)
    if (!buffer) {
      buffer = this.upload(shapePoints(name, this.count))
      this.buffers.set(name, buffer)
    }
    return buffer
  }

  draw(f: Frame) {
    const { gl, at } = this
    const { width, height } = gl.canvas as HTMLCanvasElement
    const dpr = width / ((gl.canvas as HTMLCanvasElement).clientWidth || width)
    gl.viewport(0, 0, width, height)
    gl.clear(gl.COLOR_BUFFER_BIT)
    ;[this.prepare(f.from), this.prepare(f.to), this.seeds].forEach((buffer, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0)
    })
    const [from, to] = [SHAPE_STYLE[f.from], SHAPE_STYLE[f.to]]
    const lean = f.pointer ? { x: f.pointer.x * f.pointer.force * 0.16, y: -f.pointer.y * f.pointer.force * 0.1 } : { x: 0, y: 0 }
    const pose = (s: typeof from) =>
      turn(s.pitch + lean.y, s.yaw + s.spin * f.time + s.sway * Math.sin(f.time * 0.45) + lean.x)
    gl.uniformMatrix3fv(at.uFromTurn, false, pose(from))
    gl.uniformMatrix3fv(at.uToTurn, false, pose(to))
    gl.uniform1f(at.uFromMotion, from.motion)
    gl.uniform1f(at.uToMotion, to.motion)
    gl.uniform1f(at.uMix, f.mix)
    gl.uniform1f(at.uTime, f.time)
    gl.uniform1f(at.uDawn, f.dawn ?? 0)
    // Fewer points, each a little bigger and brighter, so the picture holds up.
    const thin = this.count / this.drawn
    gl.uniform1f(at.uLight, (f.light ?? 1) * Math.pow(thin, 0.35))
    gl.uniform1f(at.uDot, Math.max(1.6, Math.min(3.4, 1 + f.radius / 190)) * dpr * Math.pow(thin, 0.15))
    gl.uniform2f(at.uCentre, f.x, f.y)
    gl.uniform2f(at.uSpan, (f.radius * 2 * dpr) / width, (f.radius * 2 * dpr) / height)
    gl.uniform3f(at.uPointer, f.pointer?.x ?? 9, f.pointer?.y ?? 9, f.pointer?.force ?? 0)
    gl.drawArrays(gl.POINTS, 0, this.drawn)
  }

  destroy() {
    const { gl } = this
    this.buffers.forEach((b) => gl.deleteBuffer(b))
    gl.deleteBuffer(this.seeds)
    gl.deleteProgram(this.program)
  }
}
