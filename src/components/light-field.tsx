'use client'

import { useEffect, useRef } from 'react'
import type { ShapeName } from '@/lib/particles/shapes'
import { above, beside, hasSide } from '@/lib/particles/place'
import { motionPaused, useLight, type Tick } from '@/lib/particles/use-light'
import { cn } from '@/lib/utils'

/**
 * One shape behind a page heading. It gathers out of loose light when the page
 * opens. Put it first inside a `relative` section; it fills the section and
 * fades into the page below.
 */
export function LightField({
  shape,
  start = 'dust',
  layout = 'beside',
  className,
}: {
  shape: ShapeName
  start?: ShapeName
  /** `beside` sits right of the words on wide screens; `behind` fills the section. */
  layout?: 'beside' | 'behind'
  className?: string
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const age = useRef(0)
  const words = useRef(0)

  // How far down the section its words start.
  useEffect(() => {
    const section = canvas.current?.closest('section, main')
    const first = section?.querySelector('a, h1')
    if (!section || !first) return
    const measure = () => { words.current = first.getBoundingClientRect().top - section.getBoundingClientRect().top }
    const observer = new ResizeObserver(measure)
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useLight(canvas, [start, shape], ({ time, dt, width, height, still }: Tick) => {
    age.current += dt
    const t = still || motionPaused() ? 1 : Math.min(1, age.current / 2.4)
    const view =
      layout === 'behind'
        ? { x: 0, y: width >= 1024 ? -0.52 : -0.78, radius: Math.max(width * 0.3, height * 0.42), light: 0.8 }
        : hasSide(width, height)
          ? beside(width, height, 560)
          : above(width, height, words.current)
    return { from: start, to: shape, mix: 1 - Math.pow(1 - t, 3), time, ...view }
  })

  return (
    <div aria-hidden className={cn('sky-night pointer-events-none absolute inset-x-0 top-0 h-full', className)}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void" />
    </div>
  )
}
