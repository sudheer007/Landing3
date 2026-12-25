/**
 * The film: black-and-white frames in public/film, played by the scroll
 * instead of a clock. Every frame fades to black at its edges, so on a black
 * page it has none.
 */
export const FRAME = { w: 1120, h: 700 }
const REELS = { rise: 30, closer: 48, talk: 40 } as const
type Reel = keyof typeof REELS

const picture = (name: string) => {
  const img = new Image()
  img.decoding = 'async'
  img.src = `/film/${name}.webp`
  return img
}
const there = (img?: HTMLImageElement) => !!img && img.complete && img.naturalWidth > 0

/** `changed` is called whenever another frame has arrived. Null when nothing can be drawn here. */
export function threadFilm(changed: () => void) {
  const canvas = document.createElement('canvas')
  canvas.width = FRAME.w
  canvas.height = FRAME.h
  const ctx = canvas.getContext('2d')
  const spare = document.createElement('canvas')
  spare.width = FRAME.w
  spare.height = FRAME.h
  const mask = spare.getContext('2d')
  if (!ctx || !mask) return null

  const reels: Partial<Record<Reel, HTMLImageElement[]>> = {}
  const edges = picture('edges')
  const water = picture('water')
  let gone = false
  let shown = ''

  /** Every eighth frame first, then the ones between, so an early scroll already has something to show. */
  function load(name: Reel) {
    const frames: HTMLImageElement[] = (reels[name] = [])
    const wait: Promise<unknown>[] = []
    for (const step of [8, 4, 2, 1]) {
      for (let i = REELS[name] - 1; i >= 0; i -= step) {
        if (frames[i]) continue
        frames[i] = picture(`${name}/${String(i).padStart(2, '0')}`)
        wait.push(frames[i].decode().catch(() => {}).then(() => { if (!gone) changed() }))
      }
    }
    return Promise.all(wait)
  }

  /** The frame at t, or the nearest one that has arrived. */
  function frame(name: Reel, t: number): [HTMLImageElement, string] | null {
    const frames = reels[name]
    if (!frames) return null
    const last = REELS[name] - 1
    const at = Math.round(t * last)
    for (let off = 0; off <= last; off++) {
      for (const i of [at - off, at + off]) if (i >= 0 && i <= last && there(frames[i])) return [frames[i], `${name}${i}`]
    }
    return null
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
  const loaded = {
    rise: load('rise'),
    // The rest can wait until the opening is in.
    all: Promise.resolve(),
  }
  loaded.all = loaded.rise.then(() => { if (!gone) return load('closer').then(() => { if (!gone) return load('talk') }) }).then(() => {})

  return {
    canvas,
    opening: loaded.rise,

    /** One frame of a reel. `into` fades the first frames in over the end of the reel before it. */
    play(name: Reel, t: number, into?: { from: Reel; t: number }) {
      const now = frame(name, t)
      // Nothing of this reel has arrived yet, so the screen stays dark.
      if (!now) return paint('dark', () => ctx.clearRect(0, 0, FRAME.w, FRAME.h))
      const before = into && into.t < 1 ? frame(into.from, 1) : null
      paint(now[1] + (before ? into!.t.toFixed(2) : ''), () => {
        ctx.drawImage(before ? before[0] : now[0], 0, 0)
        if (!before) return
        ctx.globalAlpha = into!.t
        ctx.drawImage(now[0], 0, 0)
      })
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
      canvas.remove()
    },
  }
}
