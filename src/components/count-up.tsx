'use client'

import { useEffect, useRef, useState } from 'react'

interface CountUpProps {
  value: string
  duration?: number
}

export function CountUp({ value, duration = 1400 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const numeric = value.match(/^(\d+(?:\.\d+)?)/)
  const [display, setDisplay] = useState(numeric ? '0' + value.slice(numeric[1].length) : value)

  useEffect(() => {
    const match = value.match(/^(\d+(?:\.\d+)?)/)
    if (!match) return
    const target = parseFloat(match[1])
    const suffix = value.slice(match[1].length)
    const isInt = Number.isInteger(target)
    const el = ref.current
    if (!el) return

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
          if (p < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      },
      { threshold: 0.5 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [value, duration])

  return <span ref={ref}>{display}</span>
}
