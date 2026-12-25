import { WINNER } from '@/lib/example'
import { BEATS, FOCUS, STEPS, T } from './beats'
import CURSOR from './cursor.json'
import { FRAME, REELS, threadFilm, type Reel } from './film'
import { cursorAt } from './robot'
import { KEPT, SPANS } from './tape'

const clamp = (t: number, from = 0, to = 1) => Math.min(to, Math.max(from, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
type Span = readonly [number, number]
/** How far b is between two moments, from 0 to 1. */
const part = (b: number, [from, to]: Span) => clamp((b - from) / (to - from))
const inOut = (t: number) => t * t * (3 - 2 * t)
const out = (t: number) => 1 - (1 - t) ** 3

type Box = { x: number; y: number; w: number; h: number }
/** Where the film is: the middle of its top edge, its height, and how much of its width shows. */
type Pose = { x: number; y: number; h: number; wide: number }
const between = (a: Pose, b: Pose, t: number): Pose => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), h: lerp(a.h, b.h, t), wide: lerp(a.wide, b.wide, t) })
/** The big picture is cut to the shape of a card first, then flies to its place among the others. */
const card = (a: Pose, b: Pose, t: number): Pose => ({ ...between(a, b, inOut(clamp((t - 0.12) / 0.88))), wide: lerp(a.wide, b.wide, inOut(clamp(t / 0.5))) })

const SVG = 'http://www.w3.org/2000/svg'
/** Where the finished ad's bottle stands on a wide screen, so its line fits beside it (`--bottle` in story.css). */
const LEFT = 0.42
/** The moon never goes round faster than this many times a second, however fast the scroll: it must not flash. */
const MONTHS_A_SECOND = 1.5

/** Where the robot's cursor is in every frame that has the robot in it. */
const FACES: Partial<Record<Reel, number[][]>> = { idle: Array(REELS.idle).fill(CURSOR.idle), wake: CURSOR.wake, lift: CURSOR.lift }

/** A circle drawn around something in a hurry, with a soft white pencil. */
function pencil({ x, y, w, h }: Box) {
  const points: string[] = []
  for (let i = 0; i <= 64; i++) {
    const t = i / 64
    const a = -2.3 + t * Math.PI * 2.24
    const reach = 1.05 + 0.1 * t + 0.035 * Math.sin(t * 9)
    points.push(`${(x + w / 2 + Math.cos(a) * (w / 2) * reach * 1.13).toFixed(1)} ${(y + h / 2 + Math.sin(a) * (h / 2) * reach * 1.1 - t * h * 0.03).toFixed(1)}`)
  }
  return `M${points.join('L')}`
}

/**
 * Runs the homepage story: everything on the stage is a function of how far
 * the page has scrolled, so it works in both directions and stands still when
 * the reader does. Returns a function that puts the page back as it was, or
 * null when the film can't be shown here.
 */
export function conduct(story: HTMLElement): (() => void) | null {
  const film = threadFilm(() => wake())
  if (!film) return null
  const stage = story.querySelector<HTMLElement>('[data-stage]')!
  const find = <E extends Element = HTMLElement>(what: string, inside: ParentNode = stage) => inside.querySelector<E>(what)!
  const all = <E extends Element = HTMLElement>(what: string, inside: ParentNode = stage) => [...inside.querySelectorAll<E>(what)]
  const acts = Object.fromEntries(all('[data-act]').map((el) => [el.dataset.act!, el]))
  const { hero, months, posts, sheet, paid } = acts

  /* The screen the film is shown on, with a sharper print for the moments it stands still. */
  const screen = document.createElement('div')
  screen.className = 'film'
  screen.setAttribute('aria-hidden', 'true')
  const print = (name: string) => {
    const img = new Image()
    img.alt = ''
    img.className = 'print'
    img.dataset.src = `/film/${name}.webp`
    return img
  }
  const prints = { idle: print('idle'), awake: print('awake'), voice: print('voice'), final: print('final'), lifted: print('lifted') }
  /** The robot's face. The film leaves it out, so it can blink. */
  const cursor = document.createElement('i')
  cursor.className = 'cursor'
  screen.append(film.canvas, ...Object.values(prints), cursor)
  stage.prepend(screen)
  const hang = (img: HTMLImageElement) => { if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src } }
  film.opening.then(() => hang(prints.idle))
  const later = window.setTimeout(() => Object.values(prints).forEach(hang), 4000)

  /* The menu's links point at the acts. While they're all pinned, the marks beside the stage take over their names. */
  const marks = all('[data-mark]', story).map((mark) => ({ mark, act: find(`#${mark.dataset.mark}`) }))
  for (const { mark, act } of marks) {
    act.removeAttribute('id')
    mark.id = mark.dataset.mark!
  }

  const words = { hero: find('[data-words]', hero), months: find('[data-words]', months), sheet: find('[data-words]', sheet), posts: find('[data-words]', posts) }
  const rowsOf = (act: HTMLElement) => all('[data-row]', act).map((el) => ({ el, said: find('span', el) }))
  const rows = { months: rowsOf(months), paid: rowsOf(paid) }
  const nothing = find('[data-nothing]')
  const news = find('[data-news]', paid)
  const bill = find('[data-rows]', paid)
  const win = find('[data-win]', paid)
  const says = { job: find('[data-say="job"]'), next: find('[data-say="next"]') }
  const sayWords = { job: all('[data-word]', says.job), next: all('[data-word]', says.next) }
  const boxes = { job: find('[data-box="job"]'), talk: find('[data-box="talk"]'), ad: find('[data-box="ad"]') }
  const line = find('[data-line]')
  const lineWords = all('span', line)
  const note = find('.stage-note')
  const steps = all('[data-step]')
  const chip = find('[data-chip]')
  const heads = { sheet: find('.tiles-heads', sheet), posts: find('.tiles-heads', posts) }
  const tiles = { sheet: all('[data-tile]', sheet), posts: all('[data-tile]', posts) }
  const firstLine = find('.tile-line', tiles.sheet[0])
  const said = all('[data-said]').map((el) => ({ el, words: all('[data-word]', el), keep: 'keep' in el.dataset }))
  const played = find<SVGElement>('[data-played]')
  const head = find('[data-head]')
  const slices = all<SVGElement>('[data-slice]')
  const waves = all<SVGElement>('[data-wave]', posts)
  const winner = tiles.sheet[WINNER[0] + WINNER[1] * 5]
  /** Everything the scroll moves or fades, so it can all be put back. */
  const moved = new Set<HTMLElement | SVGElement>([played, head])

  const ring = document.createElementNS(SVG, 'svg')
  ring.setAttribute('class', 'pencil')
  ring.setAttribute('aria-hidden', 'true')
  const stroke = ring.appendChild(document.createElementNS(SVG, 'path'))
  sheet.append(ring)
  /** Copies of the kept pieces of tape, free to leave the box. */
  const flying = slices.map((slice) => {
    const copy = slice.cloneNode(true) as SVGElement
    copy.setAttribute('class', 'flying')
    copy.removeAttribute('style')
    posts.append(copy)
    return copy
  })

  const put = (el: HTMLElement | SVGElement, opacity: number, transform = '') => {
    moved.add(el)
    const value = opacity >= 0.999 ? '' : opacity.toFixed(3)
    if (el.style.opacity !== value) el.style.opacity = value
    if (el.style.transform !== transform) el.style.transform = transform
  }
  /** Comes up into its place, `far` pixels from below. */
  const rise = (el: HTMLElement, t: number, far = 26) => put(el, t, t > 0 && t < 1 ? `translateY(${((1 - t) * far).toFixed(1)}px)` : '')

  /** Types a sentence into its box, a phrase at a time, and presses the button at the end. */
  function typist(box: HTMLElement, times: readonly Span[]) {
    const phrases = all('[data-phrase]', box).map((el) => all('[data-letter]', el))
    const letters = phrases.flat()
    const send = find('[data-send]', box)
    const caret = document.createElement('i')
    caret.className = 'caret'
    box.append(caret)
    moved.add(send)
    let stops: [number, number, number][] = []
    let typed = -1
    const end = times[times.length - 1][1]
    return {
      letters,
      caret,
      /** Where the caret stands when everything is typed, in the box. */
      end: () => stops[stops.length - 1],
      measure(place: (el: Element) => Box) {
        const at = place(box)
        const first = place(letters[0])
        stops = [[first.x - at.x, first.y - at.y, first.h], ...letters.map((el): [number, number, number] => { const r = place(el); return [r.x + r.w - at.x, r.y - at.y, r.h] })]
        typed = -1
      },
      type(b: number) {
        const press = part(b, [end, end + 0.05]) - part(b, [end + 0.05, end + 0.12])
        send.style.transform = `scale(${(1 - press * 0.16).toFixed(3)})`
        send.style.opacity = b >= times[0][0] + 0.05 ? '1' : '0.35'
        let count = 0
        phrases.forEach((phrase, i) => { count += Math.round(part(b, times[i]) * phrase.length) })
        if (count === typed) return
        typed = count
        letters.forEach((el, i) => { el.style.opacity = i < count ? '1' : '0' })
        const [x, y, h] = stops[count]
        caret.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
        caret.style.height = `${h}px`
      },
    }
  }
  const asking = typist(boxes.job, T.ask)
  /** The caret on its way from the box to the robot's face. */
  const spark = document.createElement('i')
  spark.className = 'spark'
  acts.job.append(spark)
  const writing = typist(boxes.ad, T.type)

  /* ── Measuring: where everything has to be, on this screen ── */

  let [W, H, V, beat] = [1, 1, 1, 1]
  let poses = {} as Record<'sitting' | 'waking' | 'talking' | 'clip' | 'making' | 'full' | 'first' | 'lifting', Pose>
  let tape: Box[] = []
  let land: Box[] = []
  /** The caret's place in the box and its new place on the face: middle, width, height and tilt. */
  let trip: [number[], number[]] = [[0, 0, 1, 1, 0], [0, 0, 1, 1, 0]]
  let base = 1
  let dash = 1

  function measure() {
    for (const el of moved) el.style.transform = ''
    const s = stage.getBoundingClientRect()
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect()
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }
    }
    W = s.width
    H = s.height
    // The part of the screen that's visible while a phone's address bar is out.
    const probe = stage.appendChild(document.createElement('i'))
    probe.style.cssText = 'position:absolute;height:100svh;visibility:hidden'
    V = Math.min(H, probe.offsetHeight || H)
    probe.remove()
    beat = Math.max(1, (story.offsetHeight - H) / BEATS)

    const side = W >= 1024
    const pose = (x: number, h: number, y: number): Pose => ({ x: W * x, y, h, wide: 1 })
    // On a phone it sits above the opening's words, however many lines they take. Its feet are 73% down the picture.
    const above = (box(acts.hero.querySelector('.beside-words')!).y - V * 0.04) / 0.73
    const sitting = side ? Math.min(V * 1.02, W * 0.68) : Math.min(V * 0.62, W * 1.42, Math.max(V * 0.5, above))
    const waking = side ? Math.min(V * 0.96, W * 0.72) : Math.min(V * 0.8, W * 1.9)
    const talking = side ? Math.min(V * 0.74, W * 0.72) : Math.min(V * 0.66, W * 1.6)
    const making = side ? Math.min(V * 0.8, W * 0.72) : Math.min(V * 0.7, W * 1.7)
    const full = side ? Math.min(V * 0.95, W * 0.72) : Math.min(V * 0.82, W * 1.62)
    /** On a wide screen the edge of the moon stands just past the middle, so it never runs under the words. `edge` is where that is in the picture. */
    const beside = (edge: number, y: number): Pose => ({ x: W * 0.505 + (0.5 - edge) * sitting * (FRAME.w / FRAME.h), y, h: sitting, wide: 1 })
    const from = (el: Element): Pose => { const r = box(el); return { x: r.x + r.w / 2, y: r.y, h: r.h, wide: r.w / (r.h * (FRAME.w / FRAME.h)) } }
    poses = {
      sitting: side ? beside(0.288, (V - sitting) * 0.5) : pose(0.5, sitting, V * 0.03),
      waking: pose(0.5, waking, side ? V * 0.07 : Math.max(V * 0.09, 98)),
      talking: pose(0.5, talking, side ? V * 0.035 : V * 0.06),
      clip: from(tiles.posts[0]),
      making: pose(0.5, making, side ? Math.max(V * 0.045, (V - making) * 0.2) : V * 0.075),
      full: side ? pose(LEFT, full, Math.max(V * 0.05, (V - full) / 2)) : pose(0.5, full, V * 0.03),
      first: from(tiles.sheet[0]),
      lifting: side ? beside(0.212, V * 0.05) : pose(0.54, sitting, Math.max(V * 0.08, 84)),
    }
    base = Math.max(...Object.values(poses).map((p) => p.h))
    screen.style.width = `${(base * FRAME.w) / FRAME.h}px`
    screen.style.height = `${base}px`

    tape = slices.map(box)
    land = waves.map(box)
    flying.forEach((el, i) => { Object.assign(el.style, { left: `${tape[i].x}px`, top: `${tape[i].y}px`, width: `${tape[i].w}px`, height: `${tape[i].h}px` }) })
    asking.measure(box)
    writing.measure(box)
    const ask = box(boxes.job)
    const [x, y, h] = asking.end()
    const { waking: near } = poses
    const [cx, cy, high, wide, tilt] = CURSOR.wake[REELS.wake - 1]
    trip = [[ask.x + x + 4, ask.y + y + h / 2, 2, h, 0], [near.x + (cx - 0.5) * near.h * (FRAME.w / FRAME.h), near.y + cy * near.h, wide * near.h, high * near.h, tilt]]

    const area = box(sheet)
    const around = box(winner)
    stroke.setAttribute('d', pencil({ ...around, x: around.x - area.x, y: around.y - area.y }))
    dash = stroke.getTotalLength()
    stroke.style.strokeDasharray = `${dash} ${dash + 20}`
  }

  /* ── The film: what's on, where, and how bright ── */

  /** The opening: the moon comes out, and there it sits. */
  let dawn = 0
  /** Months gone by. It follows the scroll, but takes its time. */
  let turned = 0
  const monthsAt = (b: number) => part(b, [T.months[0][0], T.months[2][1]]) * 3

  function project(b: number) {
    const { sitting, waking, talking, clip, making, full, first, lifting } = poses
    let at = sitting
    let bright = 0
    /** How far the picture is on its way to its tile. */
    let flown = 0
    /** Where the cursor is on the robot's face, and how clearly it shows. */
    let face: [number[], number] | null = null
    const look = (now: [Reel, number] | null) => { const at = now && FACES[now[0]]?.[now[1]]; if (at) face = [at, 1] }
    const settled = { idle: 0, awake: 0, voice: 0, final: 0, lifted: 0 }
    if (b < T.wake[0]) {
      bright = 1
      const month = dawn < 1 ? 0.5 + inOut(dawn) / 2 : turned
      film!.play('idle', (Math.round((month % 1) * REELS.idle) % REELS.idle) / (REELS.idle - 1))
      face = [CURSOR.idle, 1]
      settled.idle = month % 1 ? 0 : 1
    } else if (b < T.hear[1]) {
      bright = 1
      const t = part(b, T.wake)
      const next = part(b, T.hear)
      at = next ? between(waking, talking, inOut(next)) : between(sitting, waking, inOut(t))
      if (next) {
        film!.play('talk', 0, { from: 'wake', t: next })
        face = [CURSOR.wake[REELS.wake - 1], 1 - next]
      } else look(film!.play('wake', t))
      settled.awake = part(b, [T.wake[1], T.wake[1] + 0.05]) * (1 - part(b, [T.hear[0], T.hear[0] + 0.04]))
    } else if (b < T.cut[1]) {
      bright = 1
      flown = part(b, T.cut)
      at = card(talking, clip, flown)
      film!.play('talk', part(b, T.talk))
      settled.voice = part(b, [T.talk[1], T.talk[1] + 0.05])
    } else if (b >= T.bottle[0] && b < T.sheet[1]) {
      bright = 1
      const near = inOut(part(b, T.closer))
      flown = part(b, T.sheet)
      at = flown ? card(full, first, flown) : between(making, full, near)
      if (b < T.moon[0]) film!.draw(part(b, T.bottle), out(part(b, T.water)))
      else if (b < T.closer[0]) film!.play('rise', inOut(part(b, T.moon)))
      else film!.play('closer', part(b, T.closer), { from: 'rise', t: part(b, [T.closer[0], T.closer[0] + 0.12]) })
      settled.final = part(b, [T.closer[1], T.closer[1] + 0.05])
    } else if (b >= T.back[0]) {
      bright = inOut(part(b, T.back))
      const t = part(b, T.lift)
      at = between(sitting, lifting, inOut(t))
      look(film!.play('lift', t))
      settled.lifted = part(b, [T.lift[1], T.lift[1] + 0.05])
    }
    screen.style.opacity = bright.toFixed(3)
    screen.style.transform = `translate3d(${(at.x - (at.h * FRAME.w) / FRAME.h / 2).toFixed(2)}px, ${at.y.toFixed(2)}px, 0) scale(${(at.h / base).toFixed(5)})`
    screen.style.clipPath = at.wide < 0.999 ? `inset(0 ${((1 - at.wide) * 50).toFixed(2)}% round ${((6 * base) / at.h).toFixed(1)}px)` : ''
    // Once the words under it have gone, it flies in front of the other tiles.
    screen.style.zIndex = flown > 0.2 ? '3' : ''
    // It blinks while it has nothing to do.
    cursor.toggleAttribute('data-idle', b < T.give[1])
    cursor.style.setProperty('--glow', b < T.give[1] || b > T.back[0] ? '0' : (1 - 0.7 * out(part(b, [T.give[1], T.hear[0]]))).toFixed(2))
    cursor.style.opacity = face && face[1] < 1 ? face[1].toFixed(2) : ''
    // Nobody has two: on its way from the box, it isn't on the face yet.
    cursor.style.display = face && (b <= T.give[0] || b >= T.give[1]) ? '' : 'none'
    if (face) Object.assign(cursor.style, cursorAt(face[0]))
    for (const [name, img] of Object.entries(prints)) {
      const on = img.naturalWidth ? settled[name as keyof typeof settled] : 0
      img.style.opacity = on.toFixed(3)
      img.style.visibility = on ? '' : 'hidden'
    }
  }

  /* ── The words and the tiles ── */

  /** A sentence that arrives word by word, and leaves all at once. */
  function speak(name: 'job' | 'next', b: number, [from, there, leave, gone]: readonly [number, number, number, number]) {
    const list = sayWords[name]
    const t = part(b, [from, there]) * (1 + 0.16 * (list.length - 1))
    list.forEach((el, i) => { const k = out(clamp(t - 0.16 * i)); put(el, k, k < 1 ? `translateY(${((1 - k) * 0.4).toFixed(3)}em)` : '') })
    const off = inOut(part(b, [leave, gone]))
    put(says[name], b <= from ? 0 : 1 - off, `translateY(${(-off * V * 0.12).toFixed(1)}px)`)
  }

  /** The box comes up from below, and sinks away when it's done. */
  const box = (el: HTMLElement, on: number, off: number) => put(el, on * (1 - off), `translateY(${((1 - on) * 70 + off * 50).toFixed(1)}px)`)

  function show(b: number) {
    project(b)
    steps.forEach((el, i) => {
      el.style.setProperty('--done', part(b, STEPS[i].at).toFixed(3))
      el.toggleAttribute('data-now', b >= STEPS[i].at[0] && (i === STEPS.length - 1 || b < STEPS[i + 1].at[0]))
    })

    // It sits there.
    const away = part(b, T.leave)
    put(words.hero, 1 - away, `translateY(${(-away * V * 0.1).toFixed(1)}px)`)
    put(note, W >= 1024 ? 1 : part(b, [0.4, 0.6]))

    // Three months go by. The line is drawn first, and the payment lands in the dark.
    rows.months.forEach(({ el, said: paidIt }, i) => {
      const [from, to] = T.months[i]
      const month = part(b, [from, to])
      put(el, part(month, [0, 0.24]))
      el.style.setProperty('--drawn', out(part(month, [0, 0.5])).toFixed(3))
      rise(paidIt, out(part(month, [0.42, 0.72])))
    })
    rise(nothing, out(part(b, T.nothing)))
    const over = inOut(part(b, T.monthsGone))
    put(words.months, part(b, [T.leave[1], T.months[0][0]]) * (1 - over), `translateY(${(-over * V * 0.1).toFixed(1)}px)`)

    // Its first job.
    speak('job', b, T.sayJob)
    const next = part(b, T.hear)
    box(boxes.job, out(part(b, T.askBox)), 0)
    if (next) put(boxes.job, 1 - next)
    rise(chip, out(part(b, [T.askBox[1] - 0.06, T.askBox[1] + 0.1])), 14)
    asking.type(b)
    const given = part(b, T.give)
    asking.caret.style.visibility = given ? 'hidden' : ''
    const [here, there] = trip
    const [sx, sy, sw, sh, turn] = here.map((v, i) => lerp(v, there[i], i === 1 ? inOut(given) : out(given)))
    put(spark, given > 0 && given < 1 ? 1 : 0, `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${sw.toFixed(2)}, ${sh.toFixed(2)})`)

    // One conversation, on tape.
    const cut = part(b, T.cut)
    put(boxes.talk, next * (1 - part(cut, [0, 0.3])))
    const at = part(b, T.talk)
    played.style.clipPath = `inset(0 ${((1 - at) * 100).toFixed(2)}% 0 0)`
    slices.forEach((el, i) => {
      const t = part(at, KEPT[i])
      el.style.clipPath = `inset(0 ${((1 - t) * 100).toFixed(2)}% 0 0)`
      el.style.opacity = cut > 0 ? '0' : ''
    })
    head.style.left = `${(at * 100).toFixed(2)}%`
    said.forEach(({ el, words: list, keep }, i) => {
      const [from, to] = SPANS[i]
      const after = SPANS[i + 1]?.[0]
      const seen = part(at, [from - 0.022, from]) * (after === undefined ? 1 - part(cut, [0, 0.2]) : 1 - part(at, [after - 0.042, after - 0.022]))
      put(el, b < T.hear[1] - 0.05 ? 0 : i ? seen : Math.min(seen, part(b, [T.hear[1] - 0.05, T.hear[1] + 0.03])))
      if (seen <= 0) return
      const t = part(at, [from, to]) * list.length
      list.forEach((word, k) => { word.style.opacity = lerp(0.32, 1, clamp(t - k + 0.2)).toFixed(2) })
      if (keep) el.style.setProperty('--kept', part(at, [from, to]).toFixed(3))
    })

    // The kept pieces of tape leave the box, and each one starts a week.
    const read = inOut(part(b, T.postsGone))
    flying.forEach((el, i) => {
      const t = inOut(part(cut, [0.06 * i, 0.72 + 0.09 * i]))
      const [a, z] = [tape[i], land[i]]
      put(el, cut > 0 && cut < 1 ? 1 - part(cut, [0.94, 1]) : 0, `translate(${(t * (z.x - a.x)).toFixed(1)}px, ${(t * (z.y - a.y) - Math.sin(t * Math.PI) * V * 0.05).toFixed(1)}px) scale(${lerp(1, z.w / a.w, t).toFixed(4)}, ${lerp(1, z.h / a.h, t).toFixed(4)})`)
    })
    const filled = part(b, [T.cut[0] + 0.3, T.cut[1] + 0.36])
    tiles.posts.forEach((el, i) => {
      const [row, column] = [Math.floor(i / 5), i % 5]
      const t = i ? out(clamp(filled * 2.4 - (row * 1.1 + column * 1.9) / 8)) : b >= T.cut[1] ? 1 : 0
      put(el, t * (1 - read), t > 0 && t < 1 ? `translateX(${((1 - t) * -26).toFixed(1)}px)` : '')
    })
    const reply = out(part(b, [T.cut[0] + 0.32, T.cut[1] + 0.08]))
    put(words.posts, reply * (1 - read), `translateY(${((1 - reply) * 30 - read * V * 0.06).toFixed(1)}px)`)
    put(heads.posts, part(b, [T.cut[1], T.cut[1] + 0.2]) * (1 - read))

    // Its second job. One sentence, one ad.
    speak('next', b, T.sayNext)
    box(boxes.ad, out(part(b, T.box)), inOut(part(b, T.unbox)))
    writing.type(b)
    const spoken = out(part(b, T.line))
    put(line, spoken * (1 - part(b, [T.sheet[0], T.sheet[0] + 0.14])))
    const apart = (1 - spoken) * 0.5
    lineWords.forEach((el, i) => put(el, 1, apart ? `translateX(${(i ? -apart : apart).toFixed(3)}em)` : ''))

    // One ad, twenty ads.
    const gone = inOut(part(b, T.adsGone))
    const grown = part(b, [T.sheet[0] + 0.3, T.sheet[1] + 0.3])
    const chosen = part(b, T.ring)
    tiles.sheet.forEach((el, i) => {
      const wait = ((i % 5) + Math.floor(i / 5) * 1.4) / 8.2
      const t = i ? out(clamp(grown * 2 - wait)) : b >= T.sheet[1] ? 1 : 0
      const dim = el === winner ? 1 - part(b, [T.adsGone[0] + 0.12, T.adsGone[1]]) : (1 - chosen * 0.68) * (1 - gone)
      put(el, t * dim, t > 0 && t < 1 ? `translateY(${((1 - t) * 26).toFixed(1)}px)` : '')
    })
    put(firstLine, part(b, [T.sheet[1], T.sheet[1] + 0.14]))
    const told = out(part(b, [T.sheet[0] + 0.4, T.sheet[1] + 0.1])) * (1 - gone)
    put(words.sheet, told, gone ? '' : `translateY(${((1 - told) * 30).toFixed(1)}px)`)
    put(heads.sheet, part(b, [T.sheet[1], T.sheet[1] + 0.2]) * (1 - gone))
    put(ring, chosen > 0 ? 1 - gone : 0)
    stroke.style.strokeDashoffset = String(dash * (1 - inOut(chosen)))

    // The same three months, and then a different one.
    put(news, part(b, T.back))
    const april = part(b, T.april)
    rows.paid.forEach(({ el, said: paidYou }, i) => {
      const last = i === rows.paid.length - 1
      put(el, last ? part(april, [0, 0.4]) : part(b, [T.back[0] + 0.08 * i, T.back[1] + 0.08 * i]) * (1 - april * 0.42))
      el.style.setProperty('--drawn', out(last ? april : part(b, T.back)).toFixed(3))
      if (last) rise(paidYou, out(part(april, [0.25, 1])))
    })
    const closed = inOut(part(b, T.rowsGone))
    put(bill, 1 - closed, closed ? `translateY(${(-closed * V * 0.08).toFixed(1)}px)` : '')
    rise(win, out(part(b, T.win)), 34)

    const on: Record<string, boolean> = {
      hero: b < T.leave[1],
      months: b >= T.months[0][0] && b < T.monthsGone[1],
      job: b >= T.sayJob[0] && b < T.hear[1],
      talk: b >= T.hear[0] && b < T.cut[1],
      posts: b >= T.cut[0] + 0.3 && b < T.postsGone[1],
      ad: b >= T.sayNext[0] && b < T.unbox[1],
      sheet: b >= T.sheet[0] + 0.2 && b < T.adsGone[1],
      paid: b >= T.back[0],
    }
    for (const [name, el] of Object.entries(acts)) el.toggleAttribute('data-off', !on[name])
  }

  /* ── The loop: runs only while something is moving ── */

  let [shown, before, raf] = [-1, 0, 0]
  let started = false
  const read = () => clamp(-story.getBoundingClientRect().top / beat, 0, BEATS)

  function frame(now: number) {
    raf = 0
    const dt = Math.min(0.05, (now - before) / 1000 || 0.016)
    before = now
    const asked = read()
    // A little weight, so wheels and trackpads feel the same. Jumps from links go straight there.
    if (shown < 0 || Math.abs(asked - shown) > 1.6) shown = asked
    shown += (asked - shown) * (1 - Math.exp(-dt * 13))
    if (Math.abs(asked - shown) < 0.0006) shown = asked
    if (started) dawn = Math.min(1, dawn + dt / 1.7)
    const months = monthsAt(shown)
    // Nobody sees the moon after it has woken up, so there it can catch up at once.
    turned = shown < T.wake[0] ? turned + clamp(months - turned, -MONTHS_A_SECOND * dt, MONTHS_A_SECOND * dt) : months
    show(shown)
    if (shown !== asked || (shown < T.wake[0] && ((started && dawn < 1) || turned !== months))) wake()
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
    if (act && 'off' in act.dataset && act.dataset.act! in FOCUS) window.scrollTo({ top: story.offsetTop + FOCUS[act.dataset.act!] * beat, behavior: 'instant' })
  }

  const start = () => { if (!started) { started = true; stage.dataset.on = ''; wake() } }
  measure()
  if (read() > 0.05) { dawn = 1; turned = monthsAt(read()) }
  // The moon waits for its frames, but not for long.
  film.opening.then(start)
  const slow = window.setTimeout(start, 1600)
  before = performance.now()
  wake()

  window.addEventListener('scroll', wake, { passive: true })
  const resized = new ResizeObserver(again)
  resized.observe(stage)
  stage.addEventListener('focusin', focus)
  document.fonts?.ready.then(again)
  // A link to a part of the story arrives before the story is pinned, so go there again.
  const asks = marks.find(({ mark }) => `#${mark.id}` === location.hash)
  if (asks) window.scrollTo({ top: story.offsetTop + asks.mark.offsetTop, behavior: 'instant' })

  return () => {
    cancelAnimationFrame(raf)
    for (const timer of [later, slow]) window.clearTimeout(timer)
    window.removeEventListener('scroll', wake)
    resized.disconnect()
    stage.removeEventListener('focusin', focus)
    film.stop()
    for (const el of [screen, asking.caret, writing.caret, spark, ring, ...flying]) el.remove()
    delete stage.dataset.on
    for (const el of [...moved, ...asking.letters, ...writing.letters, ...slices, ...steps, ...said.flatMap((s) => [s.el, ...s.words]), ...[...rows.months, ...rows.paid].map((r) => r.el)]) {
      for (const name of ['clipPath', 'opacity', 'transform'] as const) el.style[name] = ''
      for (const name of ['--kept', '--drawn', '--done']) el.style.removeProperty(name)
    }
    for (const el of Object.values(acts)) el.removeAttribute('data-off')
    for (const { mark, act } of marks) {
      mark.removeAttribute('id')
      act.id = mark.dataset.mark!
    }
  }
}
