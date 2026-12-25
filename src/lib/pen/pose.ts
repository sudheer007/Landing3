/**
 * Where the pen is and which way it points. Lengths are CSS pixels in the
 * viewport, x to the right and y down; z is the height above the page.
 */
export type Pose = {
  /** The middle of the pen. */
  x: number
  y: number
  z: number
  /** From the tip to the end of the button. */
  len: number
  /** The way the button end points on the page, in radians: 0 is right, -π/2 is up. */
  turn: number
  /** How far the button end is raised off the page. */
  tilt: number
  /** Around its own length: moves the clip. */
  spin: number
  /** 0: the tip is in. 1: clicked, ready to write. */
  click: number
}

export const rad = (degrees: number) => (degrees * Math.PI) / 180
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
/** How far `v` is between two points, from 0 to 1. */
export const part = (v: number, from: number, to: number) => clamp((v - from) / (to - from))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const out = (t: number) => 1 - Math.pow(1 - t, 3)

/** The direction from the tip to the button, one unit long. */
export function along({ turn, tilt }: Pick<Pose, 'turn' | 'tilt'>): [number, number, number] {
  return [Math.cos(turn) * Math.cos(tilt), Math.sin(turn) * Math.cos(tilt), Math.sin(tilt)]
}

/** A pose with the tip at a point on the page (or `z` above it). */
export function tipAt(x: number, y: number, rest: Omit<Pose, 'x' | 'y' | 'z'>, z = 0): Pose {
  const [dx, dy, dz] = along(rest)
  const half = rest.len / 2
  return { ...rest, x: x + dx * half, y: y + dy * half, z: z + dz * half }
}

/** Between two poses. `lift` raises the pen on the way, like a hand would. */
export function mix(a: Pose, b: Pose, t: number, lift = 0): Pose {
  const pose = { ...a }
  for (const key of Object.keys(a) as (keyof Pose)[]) pose[key] = lerp(a[key], b[key], t)
  pose.z += Math.sin(Math.PI * t) * lift
  return pose
}
