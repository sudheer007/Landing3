/** Lines the pen draws. Every line is a list of points, so the tip can follow it exactly. */

export type Point = [x: number, y: number]
export type Line = { points: Point[]; /** Distance from the start to each point. */ far: number[] }

export function line(points: Point[]): Line {
  const far = [0]
  for (let i = 1; i < points.length; i++) far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  return { points, far }
}

/** The point at `t` (0 to 1) along a line. */
export function on({ points, far }: Line, t: number): Point {
  const goal = Math.min(1, Math.max(0, t)) * far[far.length - 1]
  let [low, high] = [0, far.length - 1]
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (far[middle] <= goal) low = middle
    else high = middle
  }
  const step = far[high] - far[low] || 1
  const k = (goal - far[low]) / step
  const [a, b] = [points[low], points[high]]
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}

export const toPath = ({ points }: Line) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

/** How tall each letter is in a line of made-up handwriting. 0 is a gap between words. */
const LETTERS = [1, 0.5, 0.46, 0.9, 0.5, 0, 0.48, 0.52, 1, 0.5, 0.44, 0.5, 0, 0.94, 0.5, 0.5, 0, 0.5, 0.46, 0.98, 1, 0.5, 0, 0.52, 0.9, 0.46, 0.5, 0.5, 0, 1, 0.48, 0.52, 0.94, 0.5, 0.46]

/** A line of handwriting nobody can read: from `x0` to `x1` along `y`. `skip` starts it at another word. */
export function scrawl(x0: number, x1: number, y: number, size: number, skip = 0): Line {
  const step = size * 0.4
  const points: Point[] = []
  let x = x0
  for (let i = skip; x < x1; i++) {
    const tall = LETTERS[i % LETTERS.length] * size
    if (tall === 0) {
      // Between words the pen skims along the line.
      points.push([x + step * 0.5, y], [x + step * 1.1, y])
      x += step * 1.1
      continue
    }
    const turns = 22
    for (let k = i === skip ? 0 : 1; k <= turns; k++) {
      const a = (k / turns) * Math.PI * 2
      const up = (1 - Math.cos(a)) * 0.5 * tall
      // Leaning right. The stroke swings back further than it moves on, which makes the loop.
      points.push([x + (step * k) / turns - Math.sin(a) * (size * 0.07 + tall * 0.17) + up * 0.42, y - up])
    }
    x += step
  }
  return line(points)
}

/** One quick, slightly overshooting ring around a box. */
export function ring(x: number, y: number, width: number, height: number): Line {
  const points: Point[] = []
  const [cx, cy] = [x + width / 2, y + height / 2]
  for (let i = 0; i <= 90; i++) {
    const t = i / 90
    const a = (-128 + 396 * t) * (Math.PI / 180)
    const grow = 0.95 + 0.11 * t
    points.push([cx + Math.cos(a) * width * 0.71 * grow, cy + Math.sin(a) * height * 0.68 * grow])
  }
  return line(points)
}

/** A line under some words, not quite straight. */
export function under(x: number, y: number, width: number): Line {
  const points: Point[] = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    points.push([x + width * t, y + Math.sin(t * 5.2) * 1.6 - t * 2])
  }
  return line(points)
}

/** A shape drawn by hand as an SVG path, sampled into points and placed. Browser only. */
export function traced(d: string, x: number, y: number, scale: number, samples = 260): Line {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', d)
  const size = path.getTotalLength()
  return line(Array.from({ length: samples + 1 }, (_, i) => {
    const p = path.getPointAtLength((size * i) / samples)
    return [x + p.x * scale, y + p.y * scale] as Point
  }))
}

/** A signature, in a box 600 wide and 200 high. It's nobody's name. */
export const SIGNATURE =
  'M22 142C70 96 158 8 150 34C142 62 66 176 78 160C92 142 128 96 146 100C162 104 134 148 152 148C172 148 182 98 200 100C214 102 192 146 210 148C232 150 236 66 262 22C274 4 278 30 262 78C252 108 240 150 256 148C276 146 288 104 304 104C318 104 296 148 316 146C338 144 340 102 360 104C374 106 356 146 376 144C404 140 410 96 442 104C470 112 520 118 584 66C560 128 380 172 120 184'
