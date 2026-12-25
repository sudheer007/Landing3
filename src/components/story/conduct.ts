import { createPen, type Pen } from '@/lib/pen/draw'
import { on, ring, scrawl, SIGNATURE, toPath, traced, under, type Line, type Point } from '@/lib/pen/ink'
import { clamp, inOut, lerp, mix, out, part, rad, tipAt, type Pose } from '@/lib/pen/pose'
import { WINNER } from '@/lib/example'
import { BEATS, FOCUS, T } from './beats'

/** A moment on the way. The pen glides from one to the next, unless told how to get there. */
type Key = { at: number; pose: Pose; cut?: boolean; steady?: boolean; lift?: number; ink?: Line; /** Turns around its tip, like the hand of a clock. */ round?: boolean }
type Box = { x: number; y: number; w: number; h: number }

/** The colour the pen lies on, through the story. */
const GROUND: [number, number, number, number][] = [
  [T.toOffice[0], 246, 247, 251], [T.toOffice[1], 255, 212, 10], [T.toExam[0], 255, 212, 10], [T.toExam[1], 11, 11, 16],
  [T.toSign[0], 11, 11, 16], [T.toSign[1], 255, 184, 214], [T.toBattery[0], 255, 184, 214], [T.toBattery[1], 200, 255, 43],
  [T.wrap[0], 200, 255, 43], [T.wrap[1], 229, 41, 13], [T.open[0], 229, 41, 13], [T.open[1], 246, 247, 251],
]

function groundAt(b: number): [number, number, number] {
  const i = GROUND.findIndex(([at]) => at > b)
  if (i === 0) return GROUND[0].slice(1).map((c) => c / 255) as [number, number, number]
  const [from, to] = i < 0 ? [GROUND.at(-1)!, GROUND.at(-1)!] : [GROUND[i - 1], GROUND[i]]
  const t = part(b, from[0], to[0] || 1)
  return [1, 2, 3].map((k) => lerp(from[k], to[k], t) / 255) as [number, number, number]
}

function poseAt(keys: Key[], b: number): Pose {
  let i = 1
  while (i < keys.length - 1 && keys[i].at < b) i++
  const [from, to] = [keys[i - 1], keys[i]]
  const t = part(b, from.at, to.at)
  if (to.cut) return t < 1 ? from.pose : to.pose
  if (to.ink) {
    // A hand rocks a little as it writes.
    const [x, y] = on(to.ink, t)
    return tipAt(x, y, { ...to.pose, turn: to.pose.turn + Math.sin(t * 40) * 0.035, tilt: to.pose.tilt + Math.sin(t * 27) * 0.03 })
  }
  const pose = mix(from.pose, to.pose, to.steady ? t : inOut(t), to.lift)
  if (!to.round) return pose
  const { x, y, len, turn, z } = to.pose
  return tipAt(x - (Math.cos(turn) * len) / 2, y - (Math.sin(turn) * len) / 2, pose, z)
}

const SVG = 'http://www.w3.org/2000/svg'
/** A line that hasn't been drawn yet. */
function inkIn(act: HTMLElement, ink: Line) {
  let svg = act.querySelector<SVGSVGElement>(':scope > .ink')
  if (!svg) {
    svg = document.createElementNS(SVG, 'svg')
    svg.setAttribute('class', 'ink')
    svg.setAttribute('aria-hidden', 'true')
    act.append(svg)
  }
  const path = document.createElementNS(SVG, 'path')
  path.setAttribute('d', toPath(ink))
  const size = ink.far[ink.far.length - 1]
  path.style.strokeDasharray = `${size} ${size + 20}`
  svg.append(path)
  return (t: number) => {
    path.style.visibility = t > 0 ? 'visible' : 'hidden'
    path.style.strokeDashoffset = String(size * (1 - t))
  }
}

/** The part of the stage a clock hand has passed, from twelve o'clock. */
function wedge(w: number, h: number, angle: number) {
  const reach = Math.hypot(w, h)
  const points = [`${w / 2}px ${h / 2}px`]
  const steps = Math.max(1, Math.ceil(angle / 0.5))
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (angle * i) / steps
    points.push(`${(w / 2 + Math.cos(a) * reach).toFixed(1)}px ${(h / 2 + Math.sin(a) * reach).toFixed(1)}px`)
  }
  return `polygon(${points.join(',')})`
}

/**
 * Runs the homepage story: everything on the stage is a function of how far
 * the page has scrolled, so it works in both directions and stands still when
 * the reader does. Returns a function that puts the page back as it was, or
 * null when the pen can't be drawn here.
 */
export function conduct(story: HTMLElement): (() => void) | null {
  const stage = story.querySelector<HTMLElement>('[data-stage]')!
  const find = <E extends HTMLElement = HTMLElement>(what: string, inside: ParentNode = stage) => inside.querySelector<E>(what)!
  const all = <E extends HTMLElement = HTMLElement>(what: string, inside: ParentNode = stage) => [...inside.querySelectorAll<E>(what)]
  const acts = Object.fromEntries(all('[data-act]').map((el) => [el.dataset.act!, el]))
  const { hero, office, exam, sign, battery, gift, ads, posts } = acts

  const canvas = document.createElement('canvas')
  canvas.className = 'pen'
  canvas.setAttribute('aria-hidden', 'true')
  let pen: Pen | null = createPen(canvas)
  if (!pen) return null
  stage.append(canvas)

  /* The menu's links point at the acts. While they're all pinned, the marks beside the stage take over their names. */
  const marks = all('[data-mark]', story).map((mark) => ({ mark, act: find(`#${mark.dataset.mark}`) }))
  for (const { mark, act } of marks) {
    act.removeAttribute('id')
    mark.id = mark.dataset.mark!
  }

  const clock = find('[data-clock]')
  const count = find('[data-count]')
  const [clockText, countText] = [clock.textContent, count.textContent]
  const percent = count.parentElement!
  const level = find('[data-level]')
  const told = find('[data-told]')
  const flaps = all('[data-flap]')
  const [down, across] = [find('[data-band="down"]'), find('[data-band="across"]')]
  const giftWords = find('.ad-line', gift)
  const giftNote = find('.ad-note', gift)
  const [adWords, postWords] = [find('[data-words]', ads), find('[data-words]', posts)]
  const [adGrid, postGrid] = [find('[data-tiles]', ads), find('[data-tiles]', posts)]
  const [adHeads, postHeads] = [find('.tiles-heads', ads), find('.tiles-heads', posts)]
  const [adTiles, postTiles] = [all('[data-tile]', ads), all('[data-tile]', posts)]
  const said = all('[data-said]')
  const note = find('.stage-note')
  /** Everything the scroll moves, fades or cuts, so it can all be put back. */
  const moved = [told, percent, level, ...flaps, down, across, giftWords, giftNote, adWords, postWords, adGrid, postGrid, adHeads, postHeads, ...adTiles, ...postTiles, ...said, note]
  const winner = WINNER[0] + WINNER[1] * 5
  const weekLong = (T.weeks[1] - T.weeks[0]) / said.length

  /* ── Measuring: where the pen has to be, for this screen ── */

  let [W, H, beat, small] = [1, 1, 1, false]
  let keys: Key[] = []
  let draw: Record<string, ((t: number) => void)[]> = {}
  let slash = 0
  let wall = { dx: 0, dy: 0, zoom: 1, pan: 0, winnerPan: 0 }

  function measure() {
    stage.querySelectorAll('.ink:not(.by-hand)').forEach((el) => el.remove())
    for (const el of moved) el.style.transform = ''
    count.textContent = '0'
    clock.textContent = clockText
    const s = stage.getBoundingClientRect()
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect()
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }
    }
    ;[W, H] = [s.width, s.height]
    beat = (story.offsetHeight - H) / BEATS
    small = W < 1024
    pen?.resize(W, H, Math.min(window.devicePixelRatio || 1, 2))
    draw = { exam: [], sign: [], ring: [], keep: [] }
    keys = []
    const add = (at: number, pose: Pose, how: Omit<Key, 'at' | 'pose'> = {}) => keys.push({ at, pose, ...how })
    const flat = (pose: Omit<Pose, 'z' | 'tilt'>): Pose => ({ ...pose, z: pose.len * 0.062, tilt: 0 })
    /** Long enough to reach from edge to edge, with its point out of sight. */
    const blade = 1.22

    /* Standing on its own full stop */
    const dot = find('[data-dot]')
    const text = document.createElement('canvas').getContext('2d')!
    text.font = getComputedStyle(dot).font
    const glyph = text.measureText('.')
    const d = box(dot)
    const [dotX, dotY] = [d.x + (glyph.actualBoundingBoxRight - glyph.actualBoundingBoxLeft) / 2, d.y + glyph.fontBoundingBoxAscent - glyph.actualBoundingBoxAscent / 2]
    // On a narrow screen it leans across the room between the title and the words.
    const [roomX, roomY] = [dotX - 44, box(find('.hero-words')).y - 34 - dotY]
    // On a wide one it reaches for the corner under the menu.
    const [cornerX, cornerY] = [W - dotX - 26, dotY - 82]
    const lean = clamp(Math.atan2(cornerY, cornerX), rad(34), rad(62))
    const stand = small
      ? tipAt(dotX, dotY, { len: Math.min(Math.hypot(roomX, roomY) / 1.02, W * 1.12), turn: Math.atan2(roomY, -roomX), tilt: rad(30), spin: rad(35), click: 1 })
      : tipAt(dotX, dotY, { len: Math.max(H * 0.5, Math.min(cornerX / Math.cos(lean), cornerY / Math.sin(lean)) / 0.98), turn: -lean, tilt: rad(28), spin: rad(-42), click: 1 })
    const up = small ? 90 : -90
    add(0, stand)
    add(0.06, stand)

    /* Worth stealing */
    const edge = H * blade
    const side = (x: number) => flat({ x, y: small ? H - 0.47 * edge : 0.47 * edge, len: edge, turn: rad(up), spin: rad(small ? 60 : -35), click: 0 })
    add(T.toOffice[0], side(W + edge * 0.05), { lift: 120 })
    add(T.toOffice[1], side(-edge * 0.05), { steady: true })
    const o = box(find('[data-spot="office"]'))
    const lie = flat({ x: o.x + o.w / 2, y: o.y + o.h / 2, len: o.w * 0.98, turn: rad(small ? 180 : -180), spin: rad(small ? 160 : -20), click: 0 })
    add(1.26, lie, { lift: 90 })
    const [steal, gone] = T.steal
    add(steal, lie)
    add(steal + 0.07, { ...lie, x: lie.x + lie.len * 0.05 })
    add(steal + 0.15, { ...lie, x: lie.x + lie.len * 0.05 })
    add(steal + 0.22, { ...lie, x: lie.x + lie.len * 0.1 })
    add(steal + 0.3, { ...lie, x: lie.x + lie.len * 0.1 })
    add(gone, { ...lie, x: W + lie.len * 0.75 })

    /* Keeps going */
    const beam = W * blade
    const bar = (y: number, turn: number) => flat({ x: W - 0.47 * beam, y, len: beam, turn: rad(turn), spin: rad(20), click: 0 })
    add(T.toExam[0], bar(-beam * 0.07, 0), { cut: true })
    add(T.toExam[1], bar(H + beam * 0.05, 0), { steady: true })
    const hand = { len: Math.min(W * 0.5, H * 0.72, small ? W * 1.1 : W), turn: rad(41), tilt: rad(34), spin: rad(-30), click: 1 }
    if (small) hand.len = Math.min(W * 1.05, H * 0.5)
    const e = box(find('[data-spot="exam"]'))
    const rows = 3
    const tall = e.h / rows
    const [first, last] = T.write
    for (let i = 0; i < rows; i++) {
      const size = Math.min(tall * 0.72, W * 0.15)
      const row = scrawl(e.x + size * 0.3, e.x + e.w * (i === rows - 1 ? 0.6 : 0.9), e.y + tall * (i + 0.86), size, i * 13)
      const [from, to] = [lerp(first, last, i / rows) + (i ? 0.05 : 0), lerp(first, last, (i + 1) / rows)]
      draw.exam.push(inkIn(exam, row))
      const [x, y] = row.points[0]
      add(from, tipAt(x, y, hand), { lift: 46 })
      add(to, tipAt(...row.points[row.points.length - 1], hand), { ink: row })
    }

    /* Big moments */
    const reach = Math.hypot(W, H) / 2
    const hour = (turn: number) => tipAt(W / 2, H / 2, { len: reach * 1.08, turn: rad(turn), tilt: 0, spin: rad(-30), click: 0 }, reach * 0.067)
    add(T.toSign[0], hour(-90), { lift: 160 })
    add(T.toSign[1], hour(270), { steady: true, round: true })
    const g = box(find('[data-spot="sign"]'))
    const scale = Math.min(g.w / 600, (g.h * 0.92) / 160)
    const name = traced(SIGNATURE, g.x + (g.w - 600 * scale) / 2, g.y + g.h - 154 * scale, scale)
    const signing = { ...hand, turn: hand.turn + rad(360) }
    draw.sign.push(inkIn(sign, name))
    add(T.sign[0], tipAt(...name.points[0], signing), { lift: 60 })
    add(T.sign[1], tipAt(...name.points[name.points.length - 1], signing), { ink: name })
    const [endX, endY] = name.points[name.points.length - 1]
    add(T.sign[1] + 0.12, tipAt(endX + W * 0.04, endY + H * 0.02, signing, 70))

    /* Nothing to charge */
    add(T.toBattery[0], bar(H + beam * 0.07, 360), { lift: 80 })
    add(T.toBattery[1], bar(-beam * 0.05, 360), { steady: true })
    const c = box(find('[data-spot="battery"]'))
    slash = c.w * 1.24
    const cut = flat({ x: c.x + c.w / 2, y: c.y + c.h / 2, len: slash, turn: rad(302), spin: rad(-50), click: 0 })
    add(T.drain[0] - 0.04, cut, { lift: 120 })
    add(T.wrap[0], cut)

    /* An easy gift */
    const p = box(find('[data-spot="gift"]'))
    const bow = flat({ x: p.x + p.w / 2, y: p.y, len: p.w, turn: rad(336), spin: rad(-35), click: 0 })
    add(T.ribbon[1], { ...bow, z: bow.z + 6 }, { lift: 220 })
    add(T.open[0], { ...bow, z: bow.z + 6 })
    add(T.open[0] + 0.3, { ...bow, x: W * (small ? 0.5 : 0.62), y: -bow.len * 0.5, turn: rad(300), z: 160 })

    /* The wall, and the winner */
    const grid = box(adGrid)
    const cells = box(adTiles[0].parentElement!)
    const room = small ? W - grid.x * 2 : grid.w
    const tile = adTiles.map(box)
    const pan = Math.max(0, grid.w - room)
    wall = {
      dx: W / 2 - (grid.x + grid.w / 2), dy: H / 2 - (grid.y + grid.h / 2),
      zoom: Math.max(2.6, (W * 1.5) / grid.w), pan,
      winnerPan: clamp(tile[winner].x + tile[winner].w / 2 - W / 2, 0, pan),
    }
    const won = tile[winner]
    const circle = ring(won.x - wall.winnerPan, won.y, won.w, won.h)
    draw.ring.push(inkIn(ads, circle))
    const pointing = { len: small ? Math.min(W * 0.72, 300) : Math.min(W * 0.36, H * 0.6), turn: rad(402), tilt: rad(36), spin: rad(-30), click: 1 }
    add(T.ring[0] - 0.12, tipAt(W * 0.9, H * 0.72, pointing, 260), { cut: small })
    add(T.ring[0], tipAt(...circle.points[0], pointing), { lift: 20 })
    const done = circle.points[circle.points.length - 1]
    add(T.ring[1], tipAt(...done, pointing), { ink: circle })
    const aside = small
      ? tipAt(W * 0.94, cells.y + cells.h * 0.9, pointing, 40)
      : tipAt(cells.x + cells.w + 14, cells.y + cells.h * 0.94, { ...pointing, len: pointing.len * 0.8 }, 30)
    add(T.ring[1] + 0.1, aside)

    /* One good line, one week of posts */
    const small2 = { ...pointing, len: small ? Math.min(W * 0.58, 230) : pointing.len * 0.72 }
    all('[data-keep]').forEach((el, i) => {
      const b = box(el)
      const stroke = under(b.x - 1, b.y + b.h + (small ? 0 : 1), b.w + 2)
      draw.keep.push(inkIn(posts, stroke))
      const from = T.weeks[0] + weekLong * i
      add(from + weekLong * 0.12, tipAt(...stroke.points[0], small2), { lift: 60 })
      add(from + weekLong * 0.36, tipAt(...stroke.points[stroke.points.length - 1], small2), { ink: stroke })
      if (small) add(from + weekLong * 0.5, aside)
      else add(from + weekLong * 0.5, tipAt(...stroke.points[stroke.points.length - 1], small2, 26))
    })
    // It ends beside the way in, pointing at it.
    const way = box(find('.btn', posts))
    const len = Math.min(cells.x - way.x - way.w - 60, 300)
    const off = { ...aside, x: W + aside.len }
    add(BEATS - 0.1, small ? aside : len < 150 ? off : tipAt(way.x + way.w + 18, way.y + way.h / 2, { len, turn: rad(360), tilt: 0, spin: rad(-24), click: 1 }, len * 0.062), { lift: 90 })
    add(BEATS, keys[keys.length - 1].pose)
  }

  /* ── Showing one moment ── */

  /** Which acts can be seen, and which can be pressed. */
  const seen: [HTMLElement, number, number, number, number][] = [
    [hero, 0, T.toOffice[1], 0, T.toOffice[0]],
    [office, T.toOffice[0], T.toExam[1], 9, 0],
    [exam, T.toExam[0], T.toSign[1], 9, 0],
    [sign, T.toSign[0], T.toBattery[1], 9, 0],
    [battery, T.toBattery[0], T.ribbon[0] + 0.02, 9, 0],
    [gift, T.wrap[0], T.open[1], 9, 0],
    [ads, T.ribbon[0], 99, T.open[1] - 0.1, T.weeks[0] - 0.1],
    [posts, T.weeks[0] - 0.2, 99, T.weeks[0] - 0.1, 99],
  ]
  const flag = (el: HTMLElement, name: string, yes: boolean) => { if (yes !== name in el.dataset) yes ? (el.dataset[name] = '') : delete el.dataset[name] }

  let handPose: Pose | null = null
  let held = 0
  let drop = 1

  function show(b: number) {
    for (const [el, from, to, open, shut] of seen) {
      flag(el, 'far', b < from || b > to)
      flag(el, 'off', b < open || b > shut)
    }
    let pose = poseAt(keys, b)

    // Each ad is uncovered from behind the pen.
    office.style.clipPath = `inset(0 0 0 ${clamp(b < T.toOffice[0] ? W : b > T.toOffice[1] ? 0 : pose.x, 0, W)}px)`
    exam.style.clipPath = `inset(0 0 ${clamp(b < T.toExam[0] ? H : b > T.toExam[1] ? 0 : H - pose.y, 0, H)}px 0)`
    const swept = part(b, ...T.toSign)
    sign.style.clipPath = swept < 1 ? wedge(W, H, Math.PI * 2 * swept) : 'none'
    battery.style.clipPath = `inset(${clamp(b < T.toBattery[0] ? H : b > T.toBattery[1] ? 0 : pose.y, 0, H)}px 0 0 0)`

    // Told you.
    const tail = pose.x - pose.len / 2
    const run = b > T.steal[1] ? W : b > T.steal[0] + 0.31 ? tail : 0
    told.style.opacity = run > 0 ? '1' : '0'
    told.style.clipPath = `inset(-20% calc(100% - ${Math.max(0, run - told.offsetLeft - 8)}px) -20% 0)`

    // The night goes by.
    const wrote = part(b, ...T.write)
    draw.exam.forEach((ink, i) => ink(clamp(b >= T.write[1] ? 1 : part(b, lerp(...T.write, i / 3) + (i ? 0.05 : 0), lerp(...T.write, (i + 1) / 3)))))
    const minutes = Math.round(wrote * 227)
    clock.textContent = `${2 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')} a.m.`
    draw.sign.forEach((ink) => ink(part(b, ...T.sign)))

    // The battery runs down.
    if (b > T.toBattery[0] && b < T.ribbon[1]) {
      const left = 1 - part(b, ...T.drain)
      count.textContent = String(Math.round(left * 100))
      const size = lerp(1, small ? 0.6 : 0.56, Math.pow(left, 0.8))
      percent.style.transform = `scale(${size})`
      level.style.transform = `translateY(${(1 - left) * 100}%)`
      if (b > T.drain[0] - 0.24) {
        const [s, c] = [stage.getBoundingClientRect(), find('[data-spot="battery"]').getBoundingClientRect()]
        const there: Pose = { ...pose, x: c.left - s.left + c.width / 2, y: c.top - s.top + c.height / 2, len: slash * size, z: slash * size * 0.062, tilt: 0, turn: rad(302), spin: rad(-50) }
        pose = b < T.wrap[0] ? mix(pose, there, inOut(part(b, T.drain[0] - 0.24, T.drain[0] - 0.04))) : mix(there, pose, inOut(part(b, T.wrap[0], T.wrap[0] + 0.2)))
      }
    }

    // Wrapped, then opened.
    const closed = inOut(part(b, ...T.wrap))
    const opened = inOut(part(b, T.open[0] + 0.1, T.open[1] - 0.05))
    const apart = 1 - closed + opened
    flaps[0].style.transform = `translateX(${-apart * 104}%)`
    flaps[1].style.transform = `translateX(${apart * 104}%)`
    const [tied, untied] = [part(b, ...T.ribbon), part(b, T.open[0], T.open[0] + 0.22)]
    down.style.transform = `translateY(${(out(tied) - 1 - inOut(untied)) * 101}%)`
    across.style.transform = `translateX(${(out(part(tied, 0.3, 1)) - 1) * 101 + inOut(untied) * 101}%)`
    const wished = out(part(b, T.ribbon[1] - 0.1, T.ribbon[1] + 0.06)) * (1 - part(b, T.open[0], T.open[0] + 0.12))
    giftWords.style.opacity = giftNote.style.opacity = String(wished)
    giftWords.style.transform = `scale(${lerp(0.94, 1, wished)})`

    // The wall, seen from close by and then from further and further back.
    const back = inOut(part(b, T.open[0] + 0.05, T.open[1] + 0.1))
    const zoom = Math.pow(wall.zoom, 1 - back)
    const week = clamp(Math.floor((b - T.weeks[0]) / weekLong), 0, said.length - 1)
    const inWeek = part(b, T.weeks[0] + weekLong * week, T.weeks[0] + weekLong * (week + 1))
    let pan = wall.winnerPan * back
    if (wall.pan && b > T.ring[1] + 0.1) {
      // On a small screen the calendar slides along as the days fill in: there and back.
      const away = week % 2 ? 1 : 0
      const before = week === 0 ? wall.winnerPan / wall.pan : away
      const to = lerp(before, away, inOut(part(b, T.ring[1] + 0.1, T.weeks[0] + weekLong * 0.3)))
      pan = wall.pan * lerp(week === 0 ? to : away, 1 - away, inOut(part(inWeek, 0.46, 0.92)))
    }
    const place = `translate(${(wall.dx * (1 - back) - pan).toFixed(2)}px, ${(wall.dy * (1 - back)).toFixed(2)}px) scale(${zoom.toFixed(4)})`
    adGrid.style.transform = place
    postGrid.style.transform = `translateX(${-pan.toFixed(2)}px)`
    adHeads.style.opacity = String(part(back, 0.9, 1) * (1 - part(b, T.weeks[0] - 0.2, T.weeks[0] - 0.08)))
    postHeads.style.opacity = String(part(b, T.weeks[0] - 0.12, T.weeks[0]))

    const arrive = (el: HTMLElement, t: number, leave = 0) => {
      el.style.opacity = String(out(t) * (1 - leave))
      el.style.transform = `translateY(${(1 - out(t)) * 28 - leave * 24}px)`
    }
    arrive(adWords, part(b, T.open[1] - 0.16, T.open[1] + 0.06), part(b, T.weeks[0] - 0.24, T.weeks[0] - 0.12))
    arrive(postWords, part(b, T.weeks[0] - 0.12, T.weeks[0] + 0.02))
    draw.ring.forEach((ink) => ink(b > T.weeks[0] - 0.2 ? 0 : part(b, ...T.ring)))

    // The winner steps forward, then all twenty turn over into posts.
    const wins = part(b, T.ring[1] - 0.04, T.ring[1] + 0.06) * (1 - part(b, T.weeks[0] - 0.24, T.weeks[0] - 0.1))
    adTiles.forEach((el, i) => {
      const [row, day] = [Math.floor(i / 5), i % 5]
      const inLine = wall.pan && row % 2 ? 4 - day : day
      const from = T.weeks[0] + weekLong * (row + 0.42 + inLine * 0.085)
      const turned = part(b, from, from + weekLong * 0.2)
      const hidden = turned >= 0.5
      el.style.visibility = hidden ? 'hidden' : ''
      el.style.opacity = i === winner ? '' : String(1 - wins * 0.62)
      el.style.transform = turned > 0 && !hidden ? `rotateY(${turned * 180}deg)` : ''
      const post = postTiles[i]
      post.style.visibility = hidden ? '' : 'hidden'
      post.style.transform = hidden && turned < 1 ? `rotateY(${(turned - 1) * 180}deg)` : ''
    })
    said.forEach((el, i) => {
      const from = T.weeks[0] + weekLong * i
      const come = out(part(b, from - 0.06, from + 0.06))
      const go = small && i < said.length - 1 ? part(b, from + weekLong * 0.92, from + weekLong) : 0
      el.style.opacity = String(come * (1 - go))
      el.style.transform = `translateY(${(1 - come) * 14 - go * 10}px)`
      draw.keep[i]((small && b > from + weekLong * 0.92 && i < said.length - 1) ? 0 : part(b, from + weekLong * 0.12, from + weekLong * 0.36))
    })
    // The example's label waits for the first ad and steps aside for the credits of the others.
    note.style.opacity = String(part(b, T.open[1] - 0.1, T.open[1]))

    // The pen: where the scroll puts it, or in the visitor's hand.
    if (drop < 1) pose = mix({ ...pose, y: pose.y - H * 0.5, z: pose.z + H * 0.9, turn: pose.turn - rad(14) }, pose, drop < 0.72 ? Math.pow(drop / 0.72, 2.4) : 1, 0)
    if (handPose && held > 0) pose = mix(pose, handPose, inOut(held), 0)
    pen?.draw(pose, { page: groundAt(b), shadow: 1 })
  }

  /* ── Trying the pen: press and drag on the first scene ── */

  let writing: { points: Point[]; path: SVGPathElement } | null = null
  let letGo = 0
  const canTry = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const paper = document.createElementNS(SVG, 'svg')
  paper.setAttribute('class', 'ink by-hand')
  paper.setAttribute('aria-hidden', 'true')
  if (canTry) hero.append(paper)
  const holdAt = (e: PointerEvent) => {
    const s = stage.getBoundingClientRect()
    const at: Point = [e.clientX - s.left, e.clientY - s.top]
    const base = keys[0].pose
    handPose = tipAt(...at, { len: base.len * 0.92, turn: rad(-49 + (at[0] / W - 0.5) * 18), tilt: rad(37), spin: base.spin, click: 1 })
    return at
  }
  const press = (e: PointerEvent) => {
    if (!canTry || e.pointerType === 'touch' || e.button !== 0 || shown > 0.05 || drop < 1) return
    if ((e.target as Element).closest('a, button, .hero-words p')) return
    e.preventDefault()
    hero.setPointerCapture(e.pointerId)
    hero.dataset.held = ''
    window.clearTimeout(letGo)
    const path = document.createElementNS(SVG, 'path')
    paper.append(path)
    writing = { points: [holdAt(e)], path }
    wake()
  }
  const drag = (e: PointerEvent) => {
    if (!writing) return
    writing.points.push(holdAt(e))
    // Smooth through the middles of the steps, so quick strokes stay round.
    const p = writing.points
    let d = `M${p[0][0]} ${p[0][1]}`
    for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0]} ${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2} ${(p[i][1] + p[i + 1][1]) / 2}`
    writing.path.setAttribute('d', `${d}L${p.at(-1)![0]} ${p.at(-1)![1]}`)
    wake()
  }
  const release = () => {
    if (!writing) return
    if (writing.points.length < 2) writing.path.setAttribute('d', `M${writing.points[0][0]} ${writing.points[0][1]}h.1`)
    writing = null
    letGo = window.setTimeout(() => { delete hero.dataset.held; wake() }, 700)
  }

  /* ── The loop: runs only while something is moving ── */

  let [shown, asked, before, raf] = [-1, 0, 0, 0]
  const read = () => clamp(-story.getBoundingClientRect().top / beat, 0, BEATS)

  function frame(now: number) {
    raf = 0
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016)
    before = now
    asked = read()
    // A little weight, so wheels and trackpads feel the same. Jumps from links go straight there.
    if (shown < 0 || Math.abs(asked - shown) > 1.6) shown = asked
    shown += (asked - shown) * (1 - Math.exp(-dt * 14))
    if (Math.abs(asked - shown) < 0.0006) shown = asked
    if (drop < 1) {
      drop = Math.min(1, drop + dt / 0.95)
      if (drop >= 0.72 || shown > 0.05) stage.dataset.inked = ''
      if (shown > 0.05) drop = 1
    }
    const wanted = 'held' in hero.dataset && shown < 0.05 ? 1 : 0
    held = clamp(held + (wanted ? dt / 0.16 : -dt / 0.45))
    show(shown)
    if (shown !== asked || drop < 1 || (held !== wanted)) wake()
  }
  function wake() {
    if (raf) return
    raf = requestAnimationFrame(frame)
  }
  const again = () => {
    // On a new size the same scene stays on.
    const [was, at] = [beat, read()]
    measure()
    if (beat !== was && at > 0 && at < BEATS) window.scrollTo({ top: story.offsetTop + at * beat, behavior: 'instant' })
    shown = -1
    wake()
  }

  /* Links on acts that are out of sight bring their act on when the keyboard reaches them. */
  const focus = (e: FocusEvent) => {
    const act = (e.target as Element).closest<HTMLElement>('[data-act]')
    if (act && 'off' in act.dataset) window.scrollTo({ top: story.offsetTop + FOCUS[act.dataset.act!] * beat, behavior: 'instant' })
  }
  const lost = (e: Event) => { e.preventDefault(); pen = null }
  const found = () => { pen = createPen(canvas); again() }

  measure()
  const start = read()
  if (start > 0.05) { drop = 1; stage.dataset.inked = '' } else drop = 0
  before = performance.now()
  wake()

  window.addEventListener('scroll', wake, { passive: true })
  const resized = new ResizeObserver(again)
  resized.observe(stage)
  stage.addEventListener('focusin', focus)
  hero.addEventListener('pointerdown', press)
  hero.addEventListener('pointermove', drag)
  hero.addEventListener('pointerup', release)
  hero.addEventListener('pointercancel', release)
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', found)
  document.fonts?.ready.then(again)
  // A link to a part of the story arrives before the story is pinned, so go there again.
  const asks = marks.find(({ mark }) => `#${mark.id}` === location.hash)
  if (asks) window.scrollTo({ top: story.offsetTop + asks.mark.offsetTop, behavior: 'instant' })

  return () => {
    cancelAnimationFrame(raf)
    window.clearTimeout(letGo)
    window.removeEventListener('scroll', wake)
    resized.disconnect()
    stage.removeEventListener('focusin', focus)
    hero.removeEventListener('pointerdown', press)
    hero.removeEventListener('pointermove', drag)
    hero.removeEventListener('pointerup', release)
    hero.removeEventListener('pointercancel', release)
    canvas.removeEventListener('webglcontextlost', lost)
    pen?.stop()
    canvas.remove()
    stage.querySelectorAll('.ink').forEach((el) => el.remove())
    delete stage.dataset.inked
    for (const el of [...Object.values(acts), ...moved]) {
      for (const name of ['clipPath', 'opacity', 'transform', 'visibility'] as const) el.style[name] = ''
      delete el.dataset.far
      delete el.dataset.off
    }
    ;[clock.textContent, count.textContent] = [clockText, countText]
    for (const { mark, act } of marks) {
      mark.removeAttribute('id')
      act.id = mark.dataset.mark!
    }
  }
}
