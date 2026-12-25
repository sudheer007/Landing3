import { WINNER } from '@/lib/example'
import { BEATS, FOCUS, T } from './beats'
import { FRAME, threadFilm } from './film'
import { KEPT, SPANS } from './tape'

const clamp = (t: number, from = 0, to = 1) => Math.min(to, Math.max(from, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** How far b is between two moments, from 0 to 1. */
const part = (b: number, [from, to]: readonly [number, number]) => clamp((b - from) / (to - from))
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
  const film = threadFilm(() => { shown = -1; wake() })
  if (!film) return null
  const stage = story.querySelector<HTMLElement>('[data-stage]')!
  const find = <E extends Element = HTMLElement>(what: string, inside: ParentNode = stage) => inside.querySelector<E>(what)!
  const all = <E extends Element = HTMLElement>(what: string, inside: ParentNode = stage) => [...inside.querySelectorAll<E>(what)]
  const acts = Object.fromEntries(all('[data-act]').map((el) => [el.dataset.act!, el]))
  const { sheet, posts } = acts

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
  const prints = { hero: print('hero'), final: print('final'), voice: print('voice') }
  screen.append(film.canvas, prints.hero, prints.final, prints.voice)
  stage.prepend(screen)
  const hang = (img: HTMLImageElement) => { if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src } }
  film.opening.then(() => hang(prints.hero))
  const later = window.setTimeout(() => { hang(prints.final); hang(prints.voice) }, 4000)

  /* The menu's links point at the acts. While they're all pinned, the marks beside the stage take over their names. */
  const marks = all('[data-mark]', story).map((mark) => ({ mark, act: find(`#${mark.dataset.mark}`) }))
  for (const { mark, act } of marks) {
    act.removeAttribute('id')
    mark.id = mark.dataset.mark!
  }

  const heroWords = find('.hero-words')
  const says = { ad: find('[data-say="ad"]'), talk: find('[data-say="talk"]') }
  const sayWords = { ad: all('[data-word]', says.ad), talk: all('[data-word]', says.talk) }
  const boxes = { ad: find('[data-box="ad"]'), talk: find('[data-box="talk"]') }
  const phrases = all('[data-phrase]').map((el) => all('[data-letter]', el))
  const letters = phrases.flat()
  const send = find('[data-send]')
  const caret = document.createElement('i')
  caret.className = 'caret'
  boxes.ad.append(caret)
  const line = find('[data-line]')
  const lineWords = all('span', line)
  const note = find('.stage-note')
  const words = { sheet: find('[data-words]', sheet), posts: find('[data-words]', posts) }
  const heads = { sheet: find('.tiles-heads', sheet), posts: find('.tiles-heads', posts) }
  const tiles = { sheet: all('[data-tile]', sheet), posts: all('[data-tile]', posts) }
  const said = all('[data-said]').map((el) => ({ el, words: all('[data-word]', el), keep: 'keep' in el.dataset }))
  const played = find<SVGElement>('[data-played]')
  const head = find('[data-head]')
  const slices = all<SVGElement>('[data-slice]')
  const waves = all<SVGElement>('[data-wave]', posts)
  const winner = tiles.sheet[WINNER[0] + WINNER[1] * 5]
  /** Everything the scroll moves or fades, so it can all be put back. */
  const moved = new Set<HTMLElement | SVGElement>([send, played, head])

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

  /* ── Measuring: where everything has to be, on this screen ── */

  let [W, H, V, beat] = [1, 1, 1, 1]
  let poses = {} as Record<'opening' | 'making' | 'full' | 'first' | 'talking' | 'clip', Pose>
  let tape: Box[] = []
  let land: Box[] = []
  let stops: [number, number, number][] = []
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
    const opening = side ? Math.min(V * 0.94, W * 0.66) : Math.min(V * 0.62, W * 1.6)
    const making = side ? Math.min(V * 0.8, W * 0.72) : Math.min(V * 0.7, W * 1.7)
    const full = side ? Math.min(V * 0.95, W * 0.72) : Math.min(V * 0.82, W * 1.62)
    const talking = side ? Math.min(V * 0.74, W * 0.72) : Math.min(V * 0.66, W * 1.6)
    const from = (el: Element): Pose => { const r = box(el); return { x: r.x + r.w / 2, y: r.y, h: r.h, wide: r.w / (r.h * (FRAME.w / FRAME.h)) } }
    poses = {
      opening: side ? pose(0.7, opening, Math.max(V * 0.045, (V - opening) * 0.45)) : pose(0.5, opening, V * 0.045),
      making: pose(0.5, making, side ? Math.max(V * 0.045, (V - making) * 0.2) : V * 0.075),
      full: side ? pose(LEFT, full, Math.max(V * 0.05, (V - full) / 2)) : pose(0.5, full, V * 0.03),
      first: from(tiles.sheet[0]),
      talking: pose(0.5, talking, side ? V * 0.035 : V * 0.06),
      clip: from(tiles.posts[0]),
    }
    const base = Math.max(poses.opening.h, poses.making.h, poses.full.h, poses.talking.h)
    screen.style.width = `${(base * FRAME.w) / FRAME.h}px`
    screen.style.height = `${base}px`

    tape = slices.map(box)
    land = waves.map(box)
    flying.forEach((el, i) => { Object.assign(el.style, { left: `${tape[i].x}px`, top: `${tape[i].y}px`, width: `${tape[i].w}px`, height: `${tape[i].h}px` }) })
    const at = box(boxes.ad)
    stops = letters.map((el) => { const r = box(el); return [r.x + r.w - at.x, r.y - at.y, r.h] })
    const first = box(letters[0])
    stops.unshift([first.x - at.x, first.y - at.y, first.h])

    const area = box(sheet)
    const around = box(winner)
    stroke.setAttribute('d', pencil({ ...around, x: around.x - area.x, y: around.y - area.y }))
    dash = stroke.getTotalLength()
    stroke.style.strokeDasharray = `${dash} ${dash + 20}`
  }

  /* ── The film: what's on, where, and how bright ── */

  let moon = 0
  let wanted = 1
  let up = false

  function project(b: number) {
    const { opening, making, full, first, talking, clip } = poses
    let at = opening
    let bright = 0
    /** How far the picture is on its way to its tile. */
    let flown = 0
    const settled = { hero: 0, final: 0, voice: 0 }
    if (b < T.dark[1]) {
      bright = 1 - inOut(part(b, T.dark))
      film!.play('rise', moon)
      settled.hero = up && moon > 0.996 && b < 0.4 ? 1 : 0
    } else if (b < T.sheet[1]) {
      bright = b >= T.bottle[0] ? 1 : 0
      const near = inOut(part(b, T.closer))
      flown = part(b, T.sheet)
      at = flown ? card(full, first, flown) : between(making, full, near)
      if (b < T.moon[0]) film!.draw(part(b, T.bottle), out(part(b, T.water)))
      else if (b < T.closer[0]) film!.play('rise', inOut(part(b, T.moon)))
      else film!.play('closer', part(b, T.closer), { from: 'rise', t: part(b, [T.closer[0], T.closer[0] + 0.12]) })
      settled.final = part(b, [T.closer[1], T.closer[1] + 0.05])
    } else if (b >= T.record[0] && b < T.cut[1]) {
      bright = inOut(part(b, [T.record[0], T.record[0] + 0.34]))
      flown = part(b, T.cut)
      at = card(talking, clip, flown)
      film!.play('talk', part(b, T.talk))
      settled.voice = part(b, [T.talk[1], T.talk[1] + 0.05])
    }
    const base = screen.offsetHeight || 1
    screen.style.opacity = bright.toFixed(3)
    screen.style.transform = `translate3d(${(at.x - (at.h * FRAME.w) / FRAME.h / 2).toFixed(2)}px, ${at.y.toFixed(2)}px, 0) scale(${(at.h / base).toFixed(5)})`
    screen.style.clipPath = at.wide < 0.999 ? `inset(0 ${((1 - at.wide) * 50).toFixed(2)}% round ${((6 * base) / at.h).toFixed(1)}px)` : ''
    // Once the words under it have gone, it flies in front of the other tiles.
    screen.style.zIndex = flown > 0.2 ? '3' : ''
    for (const name of ['hero', 'final', 'voice'] as const) prints[name].style.opacity = prints[name].naturalWidth ? settled[name].toFixed(3) : '0'
  }

  /* ── The words and the tiles ── */

  /** A sentence that arrives word by word, and leaves all at once. */
  function speak(name: 'ad' | 'talk', b: number, [from, there, leave, gone]: readonly [number, number, number, number]) {
    const list = sayWords[name]
    const t = part(b, [from, there]) * (1 + 0.16 * (list.length - 1))
    list.forEach((el, i) => { const k = out(clamp(t - 0.16 * i)); put(el, k, k < 1 ? `translateY(${((1 - k) * 0.4).toFixed(3)}em)` : '') })
    const off = inOut(part(b, [leave, gone]))
    put(says[name], b <= from ? 0 : 1 - off, `translateY(${(-off * V * 0.12).toFixed(1)}px)`)
  }

  let typed = -1
  function type(b: number) {
    let count = 0
    phrases.forEach((phrase, i) => { count += Math.round(part(b, T.type[i]) * phrase.length) })
    if (count === typed) return
    typed = count
    letters.forEach((el, i) => { el.style.opacity = i < count ? '1' : '0' })
    const [x, y, h] = stops[count]
    caret.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    caret.style.height = `${h}px`
  }

  function show(b: number) {
    project(b)

    const away = part(b, [0.02, 0.4])
    put(heroWords, 1 - away, `translateY(${(-away * V * 0.1).toFixed(1)}px)`)

    put(note, W >= 1024 ? 1 : part(b, [0.4, 0.6]))

    // One sentence, one ad.
    speak('ad', b, T.sayAd)
    const boxIn = out(part(b, T.box))
    const boxOut = inOut(part(b, T.unbox))
    put(boxes.ad, boxIn * (1 - boxOut), `translateY(${((1 - boxIn) * 70 + boxOut * 50).toFixed(1)}px)`)
    type(b)
    const press = part(b, [T.type[3][1], T.type[3][1] + 0.05]) - part(b, [T.type[3][1] + 0.05, T.unbox[0] + 0.04])
    send.style.transform = `scale(${(1 - press * 0.16).toFixed(3)})`
    send.style.opacity = b >= T.type[0][0] + 0.05 ? '1' : '0.35'

    const spoken = out(part(b, T.line)) * (1 - part(b, [T.sheet[0], T.sheet[0] + 0.14]))
    put(line, spoken)
    const apart = (1 - out(part(b, T.line))) * 0.5
    lineWords.forEach((el, i) => put(el, 1, apart ? `translateX(${(i ? -apart : apart).toFixed(3)}em)` : ''))

    // One ad, twenty ads.
    const gone = inOut(part(b, T.putAway))
    const grown = part(b, [T.sheet[0] + 0.3, T.sheet[1] + 0.34])
    const chosen = part(b, T.ring)
    tiles.sheet.forEach((el, i) => {
      const wait = ((i % 5) + Math.floor(i / 5) * 1.4) / 8.2
      const t = i ? out(clamp(grown * 2 - wait)) : b >= T.sheet[1] ? 1 : 0
      const dim = el === winner ? 1 - part(b, [T.putAway[0] + 0.12, T.putAway[1]]) : (1 - chosen * 0.68) * (1 - gone)
      put(el, t * dim, t > 0 && t < 1 ? `translateY(${((1 - t) * 26).toFixed(1)}px)` : '')
    })
    put(find('.tile-line', tiles.sheet[0]), part(b, [T.sheet[1], T.sheet[1] + 0.14]))
    const read = out(part(b, [T.sheet[0] + 0.4, T.sheet[1] + 0.1])) * (1 - gone)
    put(words.sheet, read, gone ? '' : `translateY(${((1 - read) * 30).toFixed(1)}px)`)
    put(heads.sheet, part(b, [T.sheet[1], T.sheet[1] + 0.2]) * (1 - gone))
    put(ring, chosen > 0 ? 1 - gone : 0)
    stroke.style.strokeDashoffset = String(dash * (1 - inOut(chosen)))

    // One conversation, on tape.
    speak('talk', b, T.sayTalk)
    const cut = part(b, T.cut)
    const recIn = out(part(b, T.record))
    const recOut = part(cut, [0, 0.3])
    put(boxes.talk, recIn * (1 - recOut), `translateY(${((1 - recIn) * 70).toFixed(1)}px)`)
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
      const next = SPANS[i + 1]?.[0]
      const seen = part(at, [from - 0.022, from]) * (next === undefined ? 1 - part(cut, [0, 0.2]) : 1 - part(at, [next - 0.034, next - 0.012]))
      put(el, b < T.talk[0] - 0.1 ? 0 : i ? seen : Math.min(seen, part(b, [T.record[1], T.record[1] + 0.05])))
      if (seen <= 0) return
      const t = part(at, [from, to]) * list.length
      list.forEach((word, k) => { word.style.opacity = lerp(0.32, 1, clamp(t - k + 0.2)).toFixed(2) })
      if (keep) el.style.setProperty('--kept', part(at, [from, to]).toFixed(3))
    })

    // The kept pieces of tape leave the box, and each one starts a week.
    flying.forEach((el, i) => {
      const t = inOut(part(cut, [0.06 * i, 0.72 + 0.09 * i]))
      const [a, z] = [tape[i], land[i]]
      put(el, cut > 0 && b < BEATS + 1 ? 1 - part(cut, [0.94, 1]) : 0, `translate(${(t * (z.x - a.x)).toFixed(1)}px, ${(t * (z.y - a.y) - Math.sin(t * Math.PI) * V * 0.05).toFixed(1)}px) scale(${lerp(1, z.w / a.w, t).toFixed(4)}, ${lerp(1, z.h / a.h, t).toFixed(4)})`)
    })
    const filled = part(b, [T.cut[0] + 0.3, T.cut[1] + 0.42])
    tiles.posts.forEach((el, i) => {
      const [row, column] = [Math.floor(i / 5), i % 5]
      const t = i ? out(clamp(filled * 2.4 - (row * 1.1 + column * 1.9) / 8)) : b >= T.cut[1] ? 1 : 0
      put(el, t, t > 0 && t < 1 ? `translateX(${((1 - t) * -26).toFixed(1)}px)` : '')
    })
    const reply = out(part(b, [T.cut[0] + 0.32, T.cut[1] + 0.08]))
    put(words.posts, reply, `translateY(${((1 - reply) * 30).toFixed(1)}px)`)
    put(heads.posts, part(b, [T.cut[1], T.cut[1] + 0.2]))

    const on: Record<string, boolean> = { hero: b < 0.4, ad: b >= T.sayAd[0] && b < T.unbox[1], sheet: b >= T.sheet[0] + 0.2 && b < T.putAway[1], talk: b >= T.sayTalk[0] && b < T.cut[1], posts: b >= T.cut[0] + 0.3 }
    for (const [name, el] of Object.entries(acts)) el.toggleAttribute('data-off', !on[name])
  }

  /* ── The opening: the moon comes up, then follows the pointer ── */

  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  let idle = 0
  const follow = (e: PointerEvent) => {
    if (!mouse || !up || shown > T.dark[1]) return
    wanted = 1 - 0.66 * clamp((e.clientY / V - 0.3) / 0.7)
    window.clearTimeout(idle)
    idle = window.setTimeout(() => { wanted = 1; wake() }, 2600)
    wake()
  }

  /* ── The loop: runs only while something is moving ── */

  let [shown, before, raf] = [-1, 0, 0]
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
    if (rising) {
      moon += (wanted - moon) * (1 - Math.exp(-dt * (up ? 4.2 : 1.9)))
      if (moon > 0.95) up = true
      if (Math.abs(wanted - moon) < 0.003) moon = wanted
    }
    show(shown)
    if (shown !== asked || (rising && moon !== wanted && shown < T.dark[1])) wake()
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
    typed = -1
    wake()
  }

  /* Links on acts that are out of sight bring their act on when the keyboard reaches them. */
  const focus = (e: FocusEvent) => {
    const act = (e.target as Element).closest<HTMLElement>('[data-act]')
    if (act && 'off' in act.dataset && act.dataset.act! in FOCUS) window.scrollTo({ top: story.offsetTop + FOCUS[act.dataset.act!] * beat, behavior: 'instant' })
  }

  let rising = false
  const rise = () => { if (!rising) { rising = true; stage.dataset.on = ''; wake() } }
  measure()
  if (read() > 0.05) { moon = 1; up = true }
  // The moon waits for its frames, but not for long.
  film.opening.then(rise)
  const slow = window.setTimeout(rise, 1600)
  before = performance.now()
  wake()

  window.addEventListener('scroll', wake, { passive: true })
  window.addEventListener('pointermove', follow, { passive: true })
  const resized = new ResizeObserver(again)
  resized.observe(stage)
  stage.addEventListener('focusin', focus)
  document.fonts?.ready.then(again)
  // A link to a part of the story arrives before the story is pinned, so go there again.
  const asks = marks.find(({ mark }) => `#${mark.id}` === location.hash)
  if (asks) window.scrollTo({ top: story.offsetTop + asks.mark.offsetTop, behavior: 'instant' })

  return () => {
    cancelAnimationFrame(raf)
    for (const timer of [later, slow, idle]) window.clearTimeout(timer)
    window.removeEventListener('scroll', wake)
    window.removeEventListener('pointermove', follow)
    resized.disconnect()
    stage.removeEventListener('focusin', focus)
    film.stop()
    for (const el of [screen, caret, ring, ...flying]) el.remove()
    delete stage.dataset.on
    for (const el of [...moved, ...letters, ...slices, ...said.flatMap((s) => [s.el, ...s.words])]) {
      for (const name of ['clipPath', 'opacity', 'transform'] as const) el.style[name] = ''
      el.style.removeProperty('--kept')
    }
    for (const el of Object.values(acts)) el.removeAttribute('data-off')
    for (const { mark, act } of marks) {
      mark.removeAttribute('id')
      act.id = mark.dataset.mark!
    }
  }
}
