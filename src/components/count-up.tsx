'use client'

import { useEffect, useRef, useState } from 'react'

interface CountUpProps {
  value: string
  duration?: number
}

/**
 * Renders the final value on the server, so crawlers and no-JS readers see
 * "1000+" rather than "0+". On the client it counts up from zero once the
 * number scrolls into view, unless the user prefers reduced motion.
 * Only the leading digits animate, so pass values without commas.
 */
export function CountUp({ value, duration = 1400 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    const match = value.match(/^(\d+(?:\.\d+)?)/)
    const el = ref.current
    if (!match || !el) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const target = parseFloat(match[1])
    const suffix = value.slice(match[1].length)
    const isInt = Number.isInteger(target)
    let frame = 0

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - p, 3)
          const current = target * eased
          setDisplay((isInt ? Math.round(current).toString() : current.toFixed(1)) + suffix)
          if (p < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.5 }
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value, duration])

  return <span ref={ref}>{display}</span>
}
