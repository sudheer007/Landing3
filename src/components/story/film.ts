/**
 * The film: black-and-white frames in public/film, played by the scroll
 * instead of a clock. Every frame fades to black at its edges, so on a black
 * page it has none.
 */
export const FRAME = { w: 1120, h: 700 }
/** In the order they're needed. `idle` goes round: one month, from full moon to full moon. */
export const REELS = { idle: 24, wake: 48, talk: 40, rise: 30, closer: 48, lift: 44 } as const
export type Reel = keyof typeof REELS
/** What a reel starts from: that picture holds its place until its own frames arrive. */
const HOLD: Partial<Record<Reel, [Reel, number]>> = { wake: ['idle', 0], talk: ['wake', 1], closer: ['rise', 1], lift: ['idle', 0] }
const NAMES = Object.keys(REELS) as Reel[]
/** Every frame in one row, and where each reel starts in it, so the end of one reel knows the beginning of the next. */
const ROW = NAMES.flatMap((name) => Array.from({ length: REELS[name] }, (_, i) => `/film/${name}/${String(i).padStart(2, '0')}.webp`))
const START = Object.fromEntries(NAMES.map((name, k) => [name, NAMES.slice(0, k).reduce((sum, n) => sum + REELS[n], 0)])) as Record<Reel, number>
/** A frame takes 3 MB once it's unpacked, so only this many stay that way. */
const KEEP = 30

const picture = (name: string) => {
  const img = new Image()
  img.decoding = 'async'
  img.src = `/film/${name}.webp`
  return img
}
const there = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0

/** `changed` is called whenever another frame is ready. Null when nothing can be drawn here. */
export function threadFilm(changed: () => void) {
  const canvas = document.createElement('canvas')
  canvas.width = FRAME.w
  canvas.height = FRAME.h
  const ctx = canvas.getContext('2d')
  const spare = document.createElement('canvas')
  spare.width = FRAME.w
  spare.height = FRAME.h
  const mask = spare.getContext('2d')
  if (!ctx || !mask || !('createImageBitmap' in window)) return null

  const edges = picture('edges')
  const water = picture('water')
  const stopped = new AbortController()
  const asked = new Set<Reel>()
  /** Frames as they arrived, by their place in the row. */
  const packed: (Blob | undefined)[] = []
  /** Frames ready to paint, the longest unused first. Null while one is being unpacked. */
  const ready = new Map<number, ImageBitmap | null>()
  let wanted: number[] = []
  let busy = 0
  let at = 0
  let gone = false
  let shown = ''

  /** Every eighth frame first, then the ones between, so an early scroll already has something to show. */
  function load(name: Reel) {
    asked.add(name)
    const order = new Set<number>()
    for (const step of [8, 4, 2, 1]) for (let i = REELS[name] - 1; i >= 0; i -= step) order.add(START[name] + i)
    return Promise.all([...order].map(async (n) => {
      try {
        const answer = await fetch(ROW[n], { signal: stopped.signal, priority: 'low' })
        if (answer.ok) packed[n] = await answer.blob()
      } catch {
        // A frame that never arrives is skipped: the nearest one is shown.
      }
      if (!gone) changed()
    }))
  }

  /** Unpacks what's wanted, nearest first, away from the thread that scrolls, so a fast scroll doesn't stutter. */
  function unpack() {
    while (busy < 3) {
      const n = wanted.find((k) => packed[k] && !ready.has(k))
      if (n === undefined) return
      busy++
      ready.set(n, null)
      createImageBitmap(packed[n]!).then(
        (bitmap) => {
          if (gone) return bitmap.close()
          ready.set(n, bitmap)
          changed()
        },
        () => { ready.delete(n); packed[n] = undefined },
      ).finally(() => { busy--; if (!gone) tidy() })
    }
  }

  /** The frame at t, or the nearest one that's ready. Asks for the ones around it, most of them ahead. */
  function frame(name: Reel, t: number): [ImageBitmap, number] | null {
    // Somebody who jumps ahead shouldn't wait for the reels before this one.
    if (!asked.has(name)) load(name)
    const end = REELS[name] - 1
    const i = Math.round(t * end)
    const n = START[name] + i
    const way = n < at ? -1 : 1
    at = n
    wanted.push(n, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => n + way * k), ...[1, 2, 3].map((k) => n - way * k))
    for (let off = 0; off <= end; off++) {
      for (const k of [i - off, i + off]) {
        const bitmap = k >= 0 && k <= end && ready.get(START[name] + k)
        if (bitmap) return [bitmap, k]
      }
    }
    return null
  }

  /** Lets go of the frames that haven't been wanted for the longest time. */
  function tidy() {
    for (const n of wanted) {
      const bitmap = ready.get(n)
      if (bitmap === undefined) continue
      ready.delete(n)
      ready.set(n, bitmap)
    }
    for (const [n, bitmap] of ready) {
      if (ready.size <= KEEP) break
      if (!bitmap) continue
      bitmap.close()
      ready.delete(n)
    }
    unpack()
  }

  /** Paints once for each new picture, however often it's asked. */
  const paint = (key: string, draw: () => void) => {
    if (key === shown) return
    shown = key
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    draw()
  }

  for (const img of [edges, water]) img.decode().catch(() => {}).then(() => { if (!gone) changed() })
  const opening = load('idle')
  // The rest can wait until the opening is in.
  opening.then(async () => {
    for (const name of NAMES) if (!gone && !asked.has(name)) await load(name)
  })

  return {
    canvas,
    opening,

    /** One frame of a reel, and which one it was. `into` fades the first frames in over the end of the reel before it. */
    play(name: Reel, t: number, into?: { from: Reel; t: number }): [Reel, number] | null {
      wanted = []
      let now = frame(name, t)
      let reel = name
      const hold = HOLD[name]
      if (!now && hold) {
        reel = hold[0]
        now = frame(...hold)
      }
      // Nothing has arrived yet, so the screen stays dark.
      if (!now) {
        paint('dark', () => ctx.clearRect(0, 0, FRAME.w, FRAME.h))
        tidy()
        return null
      }
      const before = reel === name && into && into.t < 1 ? frame(into.from, 1) : null
      paint(`${reel}${now[1]}${before ? into!.t.toFixed(2) : ''}`, () => {
        ctx.drawImage((before ?? now)[0], 0, 0)
        if (!before) return
        ctx.globalAlpha = into!.t
        ctx.drawImage(now[0], 0, 0)
      })
      tidy()
      return [reel, now[1]]
    },

    /** A light passes over the bottle and draws its edges, then the water around it catches some. */
    draw(bottle: number, pond: number) {
      if (!there(edges)) return
      const wet = pond > 0 && there(water)
      paint(`draw${bottle.toFixed(3)}${wet ? pond.toFixed(3) : ''}`, () => {
        ctx.globalCompositeOperation = 'copy'
        ctx.drawImage(edges, 0, 0)
        if (bottle < 1) {
          const x = FRAME.w * (0.34 + 0.44 * bottle)
          const light = ctx.createLinearGradient(x - 170, 0, x, 0)
          light.addColorStop(0, '#000')
          light.addColorStop(1, 'transparent')
          ctx.globalCompositeOperation = 'destination-in'
          ctx.fillStyle = light
          ctx.fillRect(0, 0, FRAME.w, FRAME.h)
        }
        if (!wet) return
        mask.globalCompositeOperation = 'copy'
        mask.drawImage(water, 0, 0)
        if (pond < 1) {
          // Rings spread from the foot of the bottle, flattened by the angle we see them from.
          const r = 40 + 1150 * pond
          mask.globalCompositeOperation = 'destination-in'
          mask.save()
          mask.translate(FRAME.w / 2, FRAME.h * 0.72)
          mask.scale(1, 0.36)
          const ring = mask.createRadialGradient(0, 0, r * 0.5, 0, 0, r)
          ring.addColorStop(0, '#000')
          ring.addColorStop(1, 'transparent')
          mask.fillStyle = ring
          mask.fillRect(-FRAME.w, -FRAME.h * 3, FRAME.w * 2, FRAME.h * 6)
          mask.restore()
        }
        ctx.globalCompositeOperation = 'source-over'
        ctx.drawImage(spare, 0, 0)
      })
    },

    stop() {
      gone = true
      stopped.abort()
      for (const bitmap of ready.values()) bitmap?.close()
      canvas.remove()
    },
  }
}
