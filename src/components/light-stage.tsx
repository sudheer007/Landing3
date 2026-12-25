'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import type { ShapeName } from '@/lib/particles/shapes'
import { above, beside, hasSide, type View } from '@/lib/particles/place'
import { motionPaused, useLight, type Tick } from '@/lib/particles/use-light'
import { MotionToggle } from '@/components/motion-toggle'
import { cn } from '@/lib/utils'

export type StageScene = {
  shape: ShapeName
  /** Scenes with a label appear in the index beside the picture. */
  label?: string
  id: string
}

/** The words' column in each scene: see the max-widths in src/app/page.tsx. */
const COLUMN = { orb: 480, rest: 528 }

function place(shape: ShapeName, w: number, h: number, words: number): View {
  // The scattered light sits behind words, so it's dimmer.
  if (shape === 'dust') return { x: 0, y: 0, radius: Math.max(w * 0.3, h * 0.42), light: 0.75 }
  const big = shape === 'orb'
  return hasSide(w, h) ? beside(w, h, big ? COLUMN.orb : COLUMN.rest, big) : above(w, h, words, big)
}

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const smooth = (a: number, b: number, n: number) => {
  const t = clamp((n - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const between = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * The scroll story. The picture stays put while the scenes scroll past it, and
 * each scene brings its own shape. Children must be one `.scene` element per
 * entry in `scenes`, in the same order. The words are ordinary page content:
 * without WebGL, or with reduced motion, they simply scroll.
 */
export function LightStage({ scenes, children }: { scenes: StageScene[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const dawn = useRef<HTMLDivElement>(null)
  const index = useRef<HTMLElement>(null)
  const layout = useRef<{ centres: number[]; words: number[]; els: HTMLElement[] }>({ centres: [], words: [], els: [] })
  const shown = useRef<number | null>(null)
  const age = useRef(0)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => {
      const els = Array.from(el.querySelectorAll<HTMLElement>('.scene'))
      const top = el.getBoundingClientRect().top
      layout.current = {
        els,
        centres: els.map((s) => {
          const box = s.getBoundingClientRect()
          return box.top - top + box.height / 2
        }),
        // How far down the screen the words start, when their scene is in the middle.
        words: els.map((s) => {
          const box = s.getBoundingClientRect()
          const words = s.firstElementChild?.getBoundingClientRect() ?? box
          return (window.innerHeight - box.height) / 2 + words.top - box.top
        }),
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  /** How far through the story the page is: 2.5 is halfway between scenes 2 and 3. */
  const progress = () => {
    const { centres } = layout.current
    if (!root.current || centres.length < 2) return 0
    const middle = window.innerHeight / 2 - root.current.getBoundingClientRect().top
    const last = centres.length - 1
    if (middle <= centres[0]) return 0
    if (middle >= centres[last]) return last
    const i = centres.findIndex((c, n) => middle >= c && middle < centres[n + 1])
    return i + (middle - centres[i]) / (centres[i + 1] - centres[i])
  }

  const frame = ({ time, dt, width, height, still }: Tick) => {
    const goal = progress()
    const last = scenes.length - 1
    // Follow the scrollbar closely, with a little weight.
    const p = still || shown.current === null ? goal : between(shown.current, goal, 1 - Math.exp(-dt * 9))
    shown.current = p

    const i = Math.min(Math.floor(p), last - 1)
    // Each shape holds still while its words are being read.
    let mix = still ? Math.round(p - i) : smooth(0.24, 0.8, p - i)
    // As the page opens, the first shape gathers out of the second, which is loose light.
    age.current += dt
    if (i === 0 && !still && !motionPaused()) mix = Math.max(mix, Math.pow(1 - Math.min(1, age.current / 2.6), 3))

    const [from, to] = [scenes[i].shape, scenes[i + 1].shape]
    const { els, words } = layout.current
    const [a, b] = [place(from, width, height, words[i] ?? height), place(to, width, height, words[i + 1] ?? height)]
    const sunrise = smooth(last - 0.75, last - 0.1, p)

    if (dawn.current) dawn.current.style.opacity = sunrise.toFixed(3)
    root.current?.toggleAttribute('data-dawn', sunrise > 0.5)
    if (!still) {
      els.forEach((el, n) => {
        const seen = clamp(1.28 - Math.abs(p - n) * (hasSide(width, height) ? 2.3 : 2.7))
        el.style.opacity = seen.toFixed(3)
        // Still there for screen readers and page search, but not in the way of clicks.
        el.toggleAttribute('data-away', seen < 0.1)
      })
    }
    if (index.current) {
      const now = Math.round(p)
      index.current.style.opacity = String(smooth(1.3, 1.8, p))
      index.current.style.visibility = p < 1.3 ? 'hidden' : 'visible'
      index.current.querySelectorAll<HTMLElement>('a').forEach((a) => {
        const n = Number(a.dataset.scene)
        a.toggleAttribute('data-now', n === now)
        a.style.setProperty('--fill', clamp(p - n + 0.5).toFixed(3))
      })
    }

    return {
      from,
      to,
      mix,
      time,
      x: between(a.x, b.x, mix),
      y: between(a.y, b.y, mix),
      radius: between(a.radius, b.radius, mix),
      dawn: sunrise,
      light: between(a.light, b.light, mix),
    }
  }

  useLight(canvas, scenes.map((s) => s.shape), frame)

  return (
    <div ref={root} className="group/stage relative">
      <div className="sticky top-0 h-[100lvh] overflow-hidden">
        <div className="sky-night absolute inset-0" />
        <div ref={dawn} className="sky-dawn absolute inset-0 opacity-0" />
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
      </div>

      <div className="pointer-events-none relative z-10 -mt-[100lvh]">{children}</div>

      {/* The timeline: along the bottom on wide screens, under the header on phones, and
          left out on short phones, where the words need the room. */}
      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="sticky top-0 h-[100svh]">
          <div className="wrap absolute inset-x-0 top-[72px] flex items-end gap-6 lg:bottom-7 lg:top-auto">
            <nav
              ref={index}
              aria-label="Jobs"
              style={{ opacity: 0, visibility: 'hidden' }}
              className="pointer-events-auto flex flex-1 gap-1.5 lg:gap-2.5 [@media(max-width:1023px)_and_(max-height:680px)]:hidden"
            >
              {scenes.map((s, n) =>
                s.label ? (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    data-scene={n}
                    className="flex-1 py-2.5 text-[15px] text-soft transition-colors hover:text-fg data-[now]:text-fg group-data-[dawn]/stage:text-ink group-data-[dawn]/stage:hover:text-ink lg:py-0"
                  >
                    <span className="sr-only lg:not-sr-only lg:mb-2.5 lg:block">{s.label}</span>
                    <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/20 group-data-[dawn]/stage:bg-ink/25">
                      <span
                        className={cn('absolute inset-0 origin-left scale-x-[var(--fill,0)]', n === scenes.length - 1 ? 'bg-peach' : 'bg-sky', 'group-data-[dawn]/stage:bg-ink')}
                      />
                    </span>
                  </a>
                ) : null
              )}
            </nav>
            <MotionToggle className="pointer-events-auto hidden lg:flex" />
          </div>
          <MotionToggle className="pointer-events-auto absolute bottom-5 right-5 lg:hidden" />
        </div>
      </div>
    </div>
  )
}
