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
  | 'campaign'
  | 'posts'
  | 'page'
  | 'emails'
  | 'book'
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
  campaign: { pitch: 0.1, yaw: -0.5,  spin: 0,    sway: 0.24, motion: MOTION.still },
  posts:   { pitch: 0.22, yaw: -0.34, spin: 0,    sway: 0.16, motion: MOTION.wave },
  page:    { pitch: 0.1,  yaw: 0.44,  spin: 0,    sway: 0.2,  motion: MOTION.still },
  emails:  { pitch: 0.14, yaw: -0.36, spin: 0,    sway: 0.22, motion: MOTION.still },
  book:    { pitch: -0.72, yaw: -0.2, spin: 0,    sway: 0.2,  motion: MOTION.still },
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

/** An open book with two pages turning. The chapter title and the ribbon are lit warm. */
function book(n: number, put: Put, rnd: Random) {
  const [wide, tall] = [0.9, 0.7]
  // How far a page stands off the table, from the spine (0) to its outer edge (1).
  const lift = (s: number) => 0.27 * Math.pow(Math.sin(Math.PI * (0.05 + 0.87 * s)), 0.7)
  const page = (side: number, s: number, v: number, up = 0, warm = 0) =>
    put(side * (0.03 + s * wide), v * tall, lift(s) + up, warm)
  // Lines of text: [height on the page, how much of its width they fill].
  const lines = [[0.5, 0.8], [0.38, 0.8], [0.26, 0.77], [0.14, 0.8], [0.02, 0.44], [-0.16, 0.8], [-0.28, 0.78], [-0.4, 0.8], [-0.52, 0.76], [-0.64, 0.8], [-0.76, 0.52]]
  const line = () => lines[Math.floor(rnd() * lines.length)]
  // Text starts at the left of a page: the outer edge on one side, the spine on the other.
  const across = (side: number, run: number) => (side < 0 ? 0.9 - rnd() * run : 0.1 + rnd() * run)
  for (let i = 0; i < n; i++) {
    const kind = rnd()
    const side = rnd() < 0.5 ? -1 : 1
    if (kind < 0.42) {
      const [v, run] = line()
      page(side, across(side, run), v + (rnd() - 0.5) * 0.026, 0.01)
    } else if (kind < 0.5) {
      // The chapter title
      const [v, run] = rnd() < 0.6 ? [0.8, 0.62] : [0.67, 0.4]
      page(-1, across(-1, run), v + (rnd() - 0.5) * 0.06, 0.012, 1)
    } else if (kind < 0.6) {
      // The ribbon, down the spine and over the bottom edge
      const t = rnd()
      const v = 1 - t * 2.36
      put(0.05 + 0.05 * Math.sin(t * 3) + (rnd() - 0.5) * 0.05, v * tall, v < -1 ? 0.02 + (1 + v) * 0.5 : 0.1 + 0.04 * Math.sin(t * 5), 1)
    } else if (kind < 0.76) {
      // The edges of both pages, and of the pages under them
      const under = -Math.floor(rnd() * 5) * 0.028
      const edge = rnd()
      if (edge < 0.4) page(side, 1, rnd() * 2 - 1, under)
      else page(side, rnd(), edge < 0.75 ? -1 : 1, under)
    } else if (kind < 0.82) {
      // The cover
      const edge = rnd()
      if (edge < 0.4) put(side * 0.99, (rnd() * 2 - 1) * 0.76, -0.1)
      else put((rnd() * 2 - 1) * 0.99, edge < 0.7 ? -0.76 : 0.76, -0.1)
    } else {
      // Two pages in the air
      const far = rnd() < 0.5
      const s = rnd() < 0.24 ? 1 : rnd()
      const v = rnd() < 0.3 ? side : rnd() < 0.6 ? line()[0] : rnd() * 2 - 1
      const angle = far ? 1.95 + 0.5 * s : 1.15 - 0.5 * s
      put(Math.cos(angle) * s * wide, v * tall, Math.sin(angle) * s * 0.8)
    }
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

/** A wall of ads being tested. One of them wins. */
const campaign: Draw = (c) => {
  const card = (x: number, y: number, w: number, h: number, look: number, z: number, warm = 0) => {
    box(c, x, y, w, h, 4, z, warm, warm ? 0.16 : 0.05, warm ? 2.2 : 1.5)
    const m = w * 0.12
    const inner = w - m * 2
    if (look === 2) {
      // Words only: a quote.
      ;[0.2, 0.36, 0.52].forEach((t, i) => rule(c, x + m, y + h * t, inner * (i === 2 ? 0.55 : 1), z, warm, 0.9, w * 0.07))
    } else {
      c.fillStyle = ink(z, warm, warm ? 0.42 : 0.3)
      c.fillRect(x + m, y + m, inner, h * 0.46)
      if (look === 1) {
        // A video: the play button sits in a clear circle, so it reads from far away.
        const [cx, cy, r] = [x + w / 2, y + m + h * 0.23, w * 0.13]
        c.globalCompositeOperation = 'destination-out'
        c.fillStyle = '#000'
        c.beginPath(); c.arc(cx, cy, r * 2.1, 0, 7); c.fill()
        c.globalCompositeOperation = 'source-over'
        c.fillStyle = ink(z + 0.06, warm)
        c.beginPath(); c.moveTo(cx - r * 0.7, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx - r * 0.7, cy + r); c.closePath(); c.fill()
      }
    }
    rule(c, x + m, y + h * 0.7, inner, z, warm, 0.9, w * 0.055)
    rule(c, x + m, y + h * 0.84, inner * 0.6, z, warm, 0.6, w * 0.045)
  }
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) card(-97 + k * 49, -96 + r * 65, 44, 59, (k * 2 + r) % 3, -0.42 + ((k * 5 + r * 3) % 4) * 0.09)
  card(-5, -50, 66, 92, 1, 0.55, 1)
}

/** A web page. The button is the part that sells. */
const page: Draw = (c) => {
  box(c, -70, -96, 140, 192, 9, -0.05, 0, 0.04, 2)
  rule(c, -70, -78, 140, -0.05, 0, 1, 1.4)
  ;[-60, -51, -42].forEach((x) => { c.fillStyle = ink(0); c.beginPath(); c.arc(x, -87, 2.6, 0, 7); c.fill() })
  rule(c, -54, -58, 104, 0.05, 0, 1, 7)
  rule(c, -54, -44, 78, 0.05, 0, 1, 7)
  rule(c, -54, -28, 100, 0, 0, 0.6)
  rule(c, -54, -20, 84, 0, 0, 0.6)
  box(c, -56, -6, 76, 26, 13, 0.4, 1, 0.5, 2.2)
  rule(c, -36, 7, 36, 0.46, 1, 1, 5)
  // Proof underneath: three short quotes.
  ;[-56, -16, 24].forEach((x, i) => {
    box(c, x, 38, 32, 44, 4, 0.1, 0, 0.1)
    rule(c, x + 6, 49, 20, 0.1, 0, 0.8, 2.2)
    rule(c, x + 6, 57, 16 + i * 2, 0.1, 0, 0.6, 2.2)
    rule(c, x + 6, 65, 12, 0.1, 0, 0.6, 2.2)
  })
  // The visitor's hand
  c.save()
  c.translate(12, 10)
  c.scale(1.5, 1.5)
  c.globalCompositeOperation = 'destination-out'
  c.fillStyle = '#000'
  const arrow = new Path2D('M0 0L20 14L11.5 15.4L16.4 25L12.2 27L7.4 17.4L0 23Z')
  c.fill(arrow)
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = ink(0.75, 1, 0.75)
  c.fill(arrow)
  c.strokeStyle = ink(0.75, 1)
  c.lineWidth = 1.4
  c.stroke(arrow)
  c.restore()
}

/** Letters going out to people who already know the shop. */
const emails: Draw = (c) => {
  const closed = (x: number, y: number, w: number, z: number) => {
    const h = w * 0.64
    box(c, x, y, w, h, 4, z, 0, 0.07, 1.6)
    c.beginPath(); c.moveTo(x + 2, y + 3); c.lineTo(x + w / 2, y + h * 0.56); c.lineTo(x + w - 2, y + 3)
    c.strokeStyle = ink(z); c.lineWidth = 1.6; c.stroke()
  }
  closed(-98, -88, 56, -0.7)
  closed(38, -96, 58, -0.45)
  closed(-96, -34, 44, -0.35)
  // The open one: flap, letter, then the front of the envelope over both.
  c.beginPath(); c.moveTo(-68, 2); c.lineTo(4, -54); c.lineTo(76, 2); c.closePath()
  c.fillStyle = ink(0.05, 0, 0.08); c.fill(); c.strokeStyle = ink(0.05); c.lineWidth = 2; c.stroke()
  box(c, -48, -66, 104, 110, 5, 0.2, 1, 0.14, 2.2)
  rule(c, -34, -48, 48, 0.24, 1, 1, 6)
  ;[-32, -22, -12, -2].forEach((y, i) => rule(c, -34, y, 76 - ((i * 17) % 30), 0.24, 1, 0.75))
  box(c, -68, 2, 144, 88, 7, 0.4, 0, 0.06, 2.2)
  c.beginPath(); c.moveTo(-66, 5); c.lineTo(4, 54); c.lineTo(74, 5)
  c.moveTo(-65, 87); c.lineTo(-18, 39); c.moveTo(73, 87); c.lineTo(26, 39)
  c.strokeStyle = ink(0.42); c.lineWidth = 2; c.stroke()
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
  posts,
  book,
  surface,
  dollar,
  campaign: fromDrawing(campaign, 1.02),
  page: fromDrawing(page, 0.94),
  emails: fromDrawing(emails, 0.94),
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
