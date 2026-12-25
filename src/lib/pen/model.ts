/**
 * The pen as triangles. It lies along x: the point at 0, the button's end at 1.
 * Each corner has a place, the way it faces, what it's made of and which part
 * it moves with.
 */

export const GLOSS = 0
export const METAL = 1
export const GRIP = 2

const FIXED = 0
const TIP = 1
const BUTTON = 2

/** Numbers per corner: 3 place, 3 facing, 1 material, 1 part. */
export const STRIDE = 8

type Outline = { made: number; part?: number; line: [along: number, radius: number][] }

/** Everything round, turned on a lathe. A new outline starts at every sharp edge. */
const TURNED: Outline[] = [
  { made: METAL, part: TIP, line: [[0, 0], [0.0006, 0.0022], [0.002, 0.0036], [0.0045, 0.0044], [0.0075, 0.0044], [0.009, 0.0038]] },
  { made: METAL, part: TIP, line: [[0.008, 0.0046], [0.02, 0.0062], [0.05, 0.0088]] },
  { made: METAL, line: [[0.03, 0.0085], [0.0308, 0.0112], [0.034, 0.0135], [0.06, 0.0222], [0.095, 0.0345], [0.128, 0.0448], [0.146, 0.0492]] },
  { made: METAL, line: [[0.146, 0.0492], [0.1475, 0.0488], [0.1482, 0.0465]] },
  { made: GRIP, line: [[0.1482, 0.047], [0.1495, 0.0496], [0.153, 0.0512], [0.18, 0.0532], [0.25, 0.0556], [0.33, 0.0572], [0.396, 0.059], [0.4005, 0.0584], [0.402, 0.0568]] },
  { made: METAL, line: [[0.402, 0.0575], [0.403, 0.0606], [0.4055, 0.0618], [0.4165, 0.0618], [0.419, 0.0606], [0.42, 0.0575]] },
  { made: GLOSS, line: [[0.42, 0.057], [0.4215, 0.0602], [0.4255, 0.0618], [0.5, 0.0624], [0.62, 0.0626], [0.76, 0.062], [0.88, 0.0606], [0.8885, 0.0598], [0.891, 0.0575]] },
  { made: METAL, line: [[0.891, 0.0575], [0.892, 0.0602], [0.8945, 0.0612], [0.912, 0.0606], [0.9165, 0.0592], [0.9185, 0.0565]] },
  { made: METAL, line: [[0.9185, 0.0565], [0.9192, 0.052], [0.9194, 0.038]] },
  { made: METAL, part: BUTTON, line: [[0.9, 0.0385], [0.984, 0.0378], [0.9905, 0.0364], [0.995, 0.0328]] },
  { made: METAL, part: BUTTON, line: [[0.995, 0.0328], [0.9985, 0.024], [1, 0.012], [1.0004, 0]] },
]

/** The clip, from the cap towards the grip: [along, height over the middle]. */
const CLIP: [number, number][] = [
  [0.913, 0.056], [0.9125, 0.066], [0.909, 0.0755], [0.902, 0.083], [0.891, 0.0875], [0.876, 0.0892],
  [0.82, 0.0884], [0.74, 0.0862], [0.67, 0.0836], [0.632, 0.0812], [0.616, 0.0786], [0.604, 0.0742], [0.597, 0.0692],
]

const AROUND = 72

export function penMesh(): { corners: Float32Array; faces: Uint16Array } {
  const corners: number[] = []
  const faces: number[] = []

  /** Joins rows of `n` corners, each row a closed ring. */
  const join = (first: number, rows: number, n: number) => {
    for (let r = 0; r < rows - 1; r++) {
      for (let i = 0; i < n; i++) {
        const a = first + r * n + i
        const b = first + r * n + ((i + 1) % n)
        faces.push(a, b, a + n, b, b + n, a + n)
      }
    }
  }

  for (const { made, part = FIXED, line } of TURNED) {
    const first = corners.length / STRIDE
    line.forEach(([x, r], i) => {
      const [x0, r0] = line[Math.max(0, i - 1)]
      const [x1, r1] = line[Math.min(line.length - 1, i + 1)]
      const size = Math.hypot(x1 - x0, r1 - r0) || 1
      const [nx, nr] = [-(r1 - r0) / size, (x1 - x0) / size]
      for (let k = 0; k < AROUND; k++) {
        const a = (k / AROUND) * Math.PI * 2
        corners.push(x, Math.cos(a) * r, Math.sin(a) * r, nx, Math.cos(a) * nr, Math.sin(a) * nr, made, part)
      }
    })
    join(first, line.length, AROUND)
  }

  // The clip is a flat bar with round edges, bent along its line.
  const edge = 20
  const first = corners.length / STRIDE
  CLIP.forEach(([x, h], i) => {
    const [x0, h0] = CLIP[Math.max(0, i - 1)]
    const [x1, h1] = CLIP[Math.min(CLIP.length - 1, i + 1)]
    const size = Math.hypot(x1 - x0, h1 - h0)
    const [tx, th] = [(x1 - x0) / size, (h1 - h0) / size]
    // Up is away from the barrel. The bar narrows to nothing at both ends.
    const [ux, uh] = [th, -tx]
    const taper = i === CLIP.length - 1 ? 0.08 : i === CLIP.length - 2 ? 0.72 : 1
    const [wide, thick] = [0.0215 * taper * (1 - 0.18 * (i / (CLIP.length - 1))), 0.0064 * Math.max(taper, 0.3)]
    for (let k = 0; k < edge; k++) {
      const a = (k / edge) * Math.PI * 2
      // A squared-off circle: flat faces, round edges.
      const bend = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.42)
      const [cy, cu] = [bend(Math.cos(a)) * wide, bend(Math.sin(a)) * thick]
      const [ny, nu] = [Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 1.7) / wide, Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 1.7) / thick]
      const n = Math.hypot(ny, nu) || 1
      corners.push(x + ux * cu, cy, h + uh * cu, (ux * nu) / n, ny / n, (uh * nu) / n, METAL, FIXED)
    }
  })
  join(first, CLIP.length, edge)

  return { corners: new Float32Array(corners), faces: new Uint16Array(faces) }
}
