/**
 * The shapes the light field takes: raw intelligence (orb, dust), one shape
 * for each playbook, the dollar sign it all leads to, and the market surface
 * on the Graycommit Go page.
 *
 * A shape is a list of points. Each point is x, y, z (roughly -1 to 1, y up)
 * and warmth (0 to 1). Colour carries meaning across the site: blue light is
 * the AI working, warm light is the part somebody pays for.
 */

export type ShapeName =
  | 'orb'
  | 'dust'
  | 'report'
  | 'manual'
  | 'tool'
  | 'reviews'
  | 'posts'
  | 'bid'
  | 'dollar'
  | 'surface'

/** Extra movement added on the graphics card. The numbers match the shader in engine.ts. */
export const MOTION = { still: 0, orb: 1, wave: 2, surface: 3 } as const

export type ShapeStyle = {
  /** Resting tilt, in radians. */
  pitch: number
  yaw: number
  /** Full turns: radians a second. Otherwise the shape only sways. */
  spin: number
  sway: number
  motion: number
}

export const SHAPE_STYLE: Record<ShapeName, ShapeStyle> = {
  orb:     { pitch: 0.32, yaw: 0,     spin: 0.09, sway: 0,    motion: MOTION.orb },
  dust:    { pitch: 0,    yaw: 0,     spin: 0.02, sway: 0,    motion: MOTION.still },
  report:  { pitch: 0.5,  yaw: -0.62, spin: 0,    sway: 0.22, motion: MOTION.still },
  manual:  { pitch: 0.12, yaw: -0.42, spin: 0,    sway: 0.2,  motion: MOTION.still },
  tool:    { pitch: 0.16, yaw: 0.42,  spin: 0,    sway: 0.2,  motion: MOTION.still },
  reviews: { pitch: 0.06, yaw: -0.3,  spin: 0,    sway: 0.24, motion: MOTION.still },
  posts:   { pitch: 0.22, yaw: -0.34, spin: 0,    sway: 0.16, motion: MOTION.wave },
  bid:     { pitch: 0.12, yaw: 0.4,   spin: 0,    sway: 0.2,  motion: MOTION.still },
  dollar:  { pitch: 0.08, yaw: -0.3,  spin: 0,    sway: 0.42, motion: MOTION.still },
  surface: { pitch: 0.5,  yaw: -0.3,  spin: 0,    sway: 0.06, motion: MOTION.surface },
}

type Random = () => number
type Put = (x: number, y: number, z: number, warm?: number) => void

/** Seeded random numbers, so a shape is the same on every visit. */
function seeded(seed: number): Random {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ── Shapes made with maths ─────────────────────── */

/** Threads of light wound around a sphere, with a loose core inside. */
function orb(n: number, put: Put, rnd: Random) {
  const threads = 72
  const shell = Math.floor(n * 0.86)
  for (let i = 0; i < shell; i++) {
    const t = i % threads
    // Great circles, each tilted and turned a little further than the last.
    const tilt = Math.acos(1 - (2 * (t + 0.5)) / threads)
    const around = (Math.floor(i / threads) / Math.floor(shell / threads)) * Math.PI * 2 + t
    const turn = t * 2.399963
    const [x, c] = [Math.cos(around), Math.sin(around)]
    const [y, z] = [c * Math.cos(tilt), c * Math.sin(tilt)]
    put(x * Math.cos(turn) - z * Math.sin(turn), y, x * Math.sin(turn) + z * Math.cos(turn))
  }
  for (let i = shell; i < n; i++) {
    const u = rnd() * 2 - 1
    const a = rnd() * Math.PI * 2
    const r = 0.62 * Math.sqrt(rnd())
    const s = Math.sqrt(1 - u * u)
    put(r * s * Math.cos(a), r * u, r * s * Math.sin(a))
  }
}

function dust(n: number, put: Put, rnd: Random) {
  for (let i = 0; i < n; i++) put((rnd() * 2 - 1) * 2.6, (rnd() * 2 - 1) * 1.7, (rnd() * 2 - 1) * 1.1)
}

/** Columns rising out of a spreadsheet. One of them changed. */
function report(n: number, put: Put, rnd: Random) {
  const cols = 8
  const rows = 5
  const [w, d, floor] = [1.06, 0.72, -0.58]
  const bars = [
    [0, 1, 0.5], [1, 3, 0.34], [2, 1, 0.78], [2, 3, 0.5], [3, 2, 0.62], [4, 1, 0.42],
    [4, 3, 0.95], [5, 2, 1.32, 1], [6, 1, 0.7], [6, 3, 0.55], [7, 2, 0.88], [1, 1, 0.66],
  ]
  const grid = Math.floor(n * 0.26)
  for (let i = 0; i < grid; i++) {
    const across = rnd() < 0.55
    const x = across ? rnd() * 2 - 1 : (Math.floor(rnd() * (cols + 1)) / cols) * 2 - 1
    const z = across ? (Math.floor(rnd() * (rows + 1)) / rows) * 2 - 1 : rnd() * 2 - 1
    put(x * w, floor, z * d)
  }
  const [hw, hd] = [w / cols - 0.03, d / rows - 0.03]
  const weights = bars.map(([, , h]) => 0.35 + h)
  const total = weights.reduce((a, b) => a + b, 0)
  for (let i = grid; i < n; i++) {
    let pick = rnd() * total
    let b = 0
    while (b < bars.length - 1 && (pick -= weights[b]) > 0) b++
    const [c, r, tall, warm = 0] = bars[b]
    const h = tall * 0.92
    let x = rnd() * 2 - 1
    let z = rnd() * 2 - 1
    let y = rnd()
    // Mostly edges, so the columns read as solid objects.
    const kind = rnd()
    if (kind < 0.5) { x = Math.sign(x) || 1; z = Math.sign(z) || 1 }
    else if (kind < 0.72) { y = 1; if (rnd() < 0.5) x = Math.sign(x) || 1; else z = Math.sign(z) || 1 }
    else if (kind < 0.8) y = 1
    else if (rnd() < 0.5) x = Math.sign(x) || 1
    else z = Math.sign(z) || 1
    put(((c + 0.5) / cols) * 2 * w - w + x * hw, floor + y * h, ((r + 0.5) / rows) * 2 * d - d + z * hd, warm)
  }
}

/** A recording: three rows of sound bars, the best passage lit warm. */
function posts(n: number, put: Put, rnd: Random) {
  const bars = 58
  for (let i = 0; i < n; i++) {
    const lane = rnd() < 0.62 ? 0 : rnd() < 0.5 ? -1 : 1
    const b = Math.floor(rnd() * bars)
    const x = ((b + 0.5) / bars) * 2 - 1
    const envelope = 0.16 + 0.84 * Math.abs(Math.sin(x * 4.2 + 0.6 + lane) * Math.cos(x * 1.5 - lane * 0.8))
    const height = envelope * (0.5 + 0.5 * Math.abs(Math.sin(b * 12.9898 + lane * 4.1))) * (lane ? 0.5 : 0.95)
    const warm = lane === 0 && b >= 33 && b <= 43 ? 1 : 0
    put(x * 1.08 + (rnd() - 0.5) * 0.012, (rnd() * 2 - 1) * height, lane * 0.55 + (rnd() - 0.5) * 0.03, warm)
  }
}

/** A sheet of points. The shader makes it move. */
function surface(n: number, put: Put, rnd: Random) {
  const cols = Math.round(Math.sqrt(n * 2.4))
  const rows = Math.floor(n / cols)
  for (let i = 0; i < n; i++) {
    const c = i % cols
    const r = Math.floor(i / cols) % rows
    put((c / (cols - 1)) * 5 - 2.5, 0, (r / (rows - 1)) * 3 - 1.5, rnd() < 0.012 ? 1 : 0)
  }
}

/* ── Shapes drawn on a canvas, then sampled ──────── */

/**
 * The drawing's colour channels carry data: red is depth, green is warmth and
 * alpha is how densely the points fill it.
 */
const ink = (z: number, warm = 0, density = 1) =>
  `rgba(${Math.round((z + 1) * 127.5)},${Math.round(warm * 255)},0,${density})`

type Draw = (c: CanvasRenderingContext2D) => void

/** Drawings use a box from -100 to 100, y down, like SVG. */
function fromDrawing(draw: Draw, scale = 1, depth = 0.02) {
  return (n: number, put: Put, rnd: Random) => {
    const size = 420
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const c = canvas.getContext('2d', { willReadFrequently: true })
    if (!c) return dust(n, put, rnd)
    c.setTransform(size / 200, 0, 0, size / 200, size / 2, size / 2)
    c.lineJoin = c.lineCap = 'round'
    draw(c)
    const { data } = c.getImageData(0, 0, size, size)
    const hits: number[] = []
    for (let i = 0; i < size * size; i++) if (rnd() * 255 < data[i * 4 + 3]) hits.push(i)
    if (!hits.length) return dust(n, put, rnd)
    for (let i = hits.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[hits[i], hits[j]] = [hits[j], hits[i]]
    }
    for (let i = 0; i < n; i++) {
      const at = hits[i % hits.length]
      const x = ((at % size) + rnd()) / size
      const y = (Math.floor(at / size) + rnd()) / size
      put(
        (x * 2 - 1) * scale,
        (1 - y * 2) * scale,
        (data[at * 4] / 127.5 - 1) * scale + (rnd() - 0.5) * depth,
        data[at * 4 + 1] / 255
      )
    }
  }
}

function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, z: number, warm = 0, fill = 0.1, line = 1.6) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  // Clear what's behind first, so nearer things cover farther ones.
  c.globalCompositeOperation = 'destination-out'
  c.fillStyle = '#000'
  c.fill()
  c.globalCompositeOperation = 'source-over'
  if (fill) { c.fillStyle = ink(z, warm, fill); c.fill() }
  c.lineWidth = line
  c.strokeStyle = ink(z, warm)
  c.stroke()
}

function rule(c: CanvasRenderingContext2D, x: number, y: number, w: number, z: number, warm = 0, density = 0.85, thick = 2.6) {
  c.strokeStyle = ink(z, warm, density)
  c.lineWidth = thick
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x + w, y)
  c.stroke()
}

function tick(c: CanvasRenderingContext2D, x: number, y: number, s: number, z: number, warm: number, thick: number) {
  c.strokeStyle = ink(z, warm)
  c.lineWidth = thick
  c.beginPath()
  c.moveTo(x - s, y)
  c.lineTo(x - s * 0.25, y + s * 0.75)
  c.lineTo(x + s, y - s * 0.8)
  c.stroke()
}

function star(c: CanvasRenderingContext2D, x: number, y: number, r: number, z: number, warm: number, fill: number) {
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2
    const q = i % 2 ? r * 0.45 : r
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
  }
  c.closePath()
  if (fill) { c.fillStyle = ink(z, warm, fill); c.fill() }
  c.strokeStyle = ink(z, warm)
  c.lineWidth = 1.4
  c.stroke()
}

/** Three sheets, the front one with numbered steps and one of them done. */
const manual: Draw = (c) => {
  box(c, -34, -92, 100, 138, 6, -0.6, 0, 0.05)
  box(c, -48, -74, 100, 138, 6, -0.2, 0, 0.06)
  box(c, -64, -56, 104, 144, 6, 0.25, 0, 0.05, 2)
  rule(c, -50, -36, 48, 0.3, 0, 1, 5)
  ;[-10, 18, 46, 72].forEach((y, i) => {
    const warm = i === 3 ? 1 : 0
    c.strokeStyle = ink(0.4, warm)
    c.lineWidth = 2
    c.beginPath()
    c.arc(-44, y, 7, 0, Math.PI * 2)
    c.stroke()
    if (warm) tick(c, -44, y, 3.6, 0.45, 1, 2)
    rule(c, -28, y - 3, 54, 0.3, warm)
    rule(c, -28, y + 4, 32 + ((i * 13) % 20), 0.3, warm, 0.6)
  })
}

/** A small app window: fields, keys and one result. */
const tool: Draw = (c) => {
  box(c, -82, -78, 164, 156, 12, -0.1, 0, 0.04, 2)
  rule(c, -82, -56, 164, -0.1, 0, 1, 1.4)
  ;[-70, -60, -50].forEach((x) => { c.fillStyle = ink(-0.05); c.beginPath(); c.arc(x, -67, 2.8, 0, 7); c.fill() })
  box(c, -68, -44, 76, 18, 4, 0.12, 0, 0.08)
  rule(c, -60, -35, 34, 0.12)
  box(c, -68, -18, 76, 18, 4, 0.12, 0, 0.08)
  rule(c, -60, -9, 48, 0.12)
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) box(c, -68 + k * 20, 12 + r * 19, 16, 15, 4, 0.22, 0, 0.16)
  box(c, 20, -44, 50, 109, 8, 0.42, 1, 0.14, 2.2)
  rule(c, 30, -28, 24, 0.45, 1)
  rule(c, 30, -16, 30, 0.45, 1, 0.6)
  rule(c, 30, 46, 30, 0.5, 1, 1, 9)
}

/** Many reviews, one pattern. */
const reviews: Draw = (c) => {
  const bubble = (x: number, y: number, w: number, h: number, z: number, line: number) => {
    box(c, x, y, w, h, 13, z, 0, 0.05, line)
    c.fillStyle = ink(z)
    c.beginPath(); c.moveTo(x + 18, y + h); c.lineTo(x + 18, y + h + 15); c.lineTo(x + 36, y + h); c.closePath(); c.fill()
  }
  bubble(12, -92, 80, 46, -0.6, 1.6)
  ;[0, 1, 2, 3, 4].forEach((i) => star(c, 26 + i * 13, -76, 5, -0.6, 0, i < 2 ? 0.7 : 0))
  rule(c, 22, -61, 52, -0.6, 0, 0.6)
  bubble(-94, -62, 74, 42, -0.3, 1.6)
  ;[0, 1, 2, 3, 4].forEach((i) => star(c, -82 + i * 13, -47, 5, -0.3, 0, i < 3 ? 0.7 : 0))
  rule(c, -86, -33, 46, -0.3, 0, 0.6)
  bubble(-66, -16, 144, 78, 0.35, 2.2)
  ;[0, 1, 2, 3, 4].forEach((i) => star(c, -42 + i * 24, 8, 10.5, 0.5, 1, i < 4 ? 0.8 : 0.12))
  rule(c, -52, 32, 112, 0.35)
  rule(c, -52, 44, 78, 0.35, 0, 0.6)
}

/** A bid: every requirement ticked, then sealed. */
const bid: Draw = (c) => {
  box(c, -66, -92, 122, 176, 7, -0.05, 0, 0.04, 2)
  rule(c, -50, -72, 60, 0, 0, 1, 6)
  ;[-46, -20, 6, 32].forEach((y, i) => {
    box(c, -50, y - 7, 14, 14, 3, 0.12, 0, 0.1)
    if (i !== 3) tick(c, -42, y - 1, 6, 0.24, 0, 2.6)
    rule(c, -26, y - 3, 66 - ((i * 11) % 24), 0)
    rule(c, -26, y + 5, 40 + ((i * 17) % 22), 0, 0, 0.55)
  })
  // The seal
  c.globalCompositeOperation = 'destination-out'
  c.beginPath(); c.arc(44, 58, 34, 0, 7); c.fill()
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = ink(0.5, 1)
  c.beginPath()
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2
    const r = i % 2 ? 31 : 35
    c.lineTo(44 + Math.cos(a) * r, 58 + Math.sin(a) * r)
  }
  c.closePath()
  c.arc(44, 58, 25, 0, Math.PI * 2, true)
  c.fill()
  tick(c, 44, 58, 13, 0.6, 1, 5)
}

/** "$" from the site's display typeface, in a box from -50 to 50. */
const DOLLAR =
  'M34 13.1C34 -0.2 27.3 -6.9 11.7 -8.4L-2.7 -9.7C-9.1 -10.4 -10.7 -12.9 -10.7 -15.9C-10.7 -19.7 -7.5 -22.5 0.3 -22.5C7.8 -22.5 11.3 -19.3 12 -14.1H33.2C32.1 -26.6 24.1 -33.1 11.7 -35.4V-50H-10.6V-35.4C-23.3 -33.1 -32.1 -26.5 -32.1 -13.7C-32.1 -1.7 -25 5.2 -11.8 6.7L2.6 8.4C10.5 9.3 11.7 12.2 11.7 15.6C11.7 19.5 8.4 22.1 0.7 22.1C-7.9 22.1 -12.2 17.6 -12.8 11.9H-34C-33.6 22.4 -27.2 32.2 -10.6 35V50H11.7V35.2C28.7 32.7 34 23.9 34 13.1Z'

const dollarFace: Draw = (c) => {
  const path = new Path2D(DOLLAR)
  c.save()
  c.scale(1.38, 1.38)
  c.fillStyle = ink(0, 1, 0.34)
  c.fill(path)
  c.strokeStyle = ink(0, 1)
  c.lineWidth = 2
  c.stroke(path)
  c.restore()
}

/** The dollar sign as a solid object, standing inside a coin's rim. */
function dollar(n: number, put: Put, rnd: Random) {
  const glyph = Math.floor(n * 0.66)
  fromDrawing(dollarFace, 1, 0)(glyph, (x, y, _z, warm) => {
    const face = rnd()
    put(x, y, face < 0.42 ? 0.14 : face < 0.7 ? -0.14 : rnd() * 0.28 - 0.14, warm)
  }, rnd)
  for (let i = glyph; i < n; i++) {
    const a = rnd() * Math.PI * 2
    const kind = rnd()
    const reed = Math.round(a * 28) / 28
    if (kind < 0.55) put(Math.cos(a) * 1.02, Math.sin(a) * 1.02, rnd() < 0.5 ? 0.12 : -0.12, 0.9)
    else if (kind < 0.8) put(Math.cos(a) * 0.93, Math.sin(a) * 0.93, rnd() < 0.5 ? 0.12 : -0.12, 0.7)
    else put(Math.cos(reed) * 1.02, Math.sin(reed) * 1.02, rnd() * 0.24 - 0.12, 0.9)
  }
}

const MAKE: Record<ShapeName, (n: number, put: Put, rnd: Random) => void> = {
  orb,
  dust,
  report,
  posts,
  surface,
  dollar,
  manual: fromDrawing(manual, 1.02),
  tool: fromDrawing(tool, 1.02),
  reviews: fromDrawing(reviews, 1.05),
  bid: fromDrawing(bid, 1.02),
}

/** Share of points that never join a shape: they stay as stars around it. */
const STARS = 0.07

let shuffled = new Uint32Array(0)

/**
 * Where each point goes in the list: one shuffle, the same for every shape. So
 * points keep their partners from shape to shape, and a slow device that draws
 * only the first part of the list thins the whole picture evenly.
 */
function slots(count: number): Uint32Array {
  if (shuffled.length !== count) {
    const rnd = seeded(7)
    shuffled = Uint32Array.from({ length: count }, (_, i) => i)
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
  }
  return shuffled
}

/**
 * All the points of a shape, four numbers each. Point number i is the same
 * particle in every shape, so points are ordered from left to right: when one
 * shape becomes another, the light flows across instead of scrambling.
 */
export function shapePoints(name: ShapeName, count: number): Float32Array {
  const rnd = seeded(name.length * 7919 + name.charCodeAt(0))
  const stars = Math.floor(count * STARS)
  const body = count - stars
  const points: number[][] = []
  MAKE[name](body, (x, y, z, warm = 0) => points.push([x, y, z, warm]), rnd)
  const order = points
    .map((p) => ({ p, key: p[0] + rnd() * 0.9 }))
    .sort((a, b) => a.key - b.key)

  const out = new Float32Array(count * 4)
  const slot = slots(count)
  order.forEach(({ p }, i) => out.set(p, slot[i] * 4))
  const sky = seeded(42)
  dust(stars, (x, y, z) => points.push([x, y, z, 0]), sky)
  for (let i = 0; i < stars; i++) out.set(points[points.length - stars + i], slot[body + i] * 4)
  return out
}
