'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Slides sideways where the screen is too narrow, and takes the keyboard's focus only then. */
export function Sideways({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [slides, setSlides] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const look = new ResizeObserver(() => setSlides(getComputedStyle(el).overflowX === 'auto' && el.scrollWidth > el.clientWidth))
    look.observe(el)
    return () => look.disconnect()
  }, [])
  return <div ref={ref} className="tiles-view" {...(slides && { tabIndex: 0, role: 'region', 'aria-label': label })}>{children}</div>
}
