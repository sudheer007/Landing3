'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Runs `onSeen` once, when the element is well inside the screen. */
export function useSeen<T extends HTMLElement>(onSeen: (el: T) => void) {
  const ref = useRef<T>(null)
  const latest = useRef(onSeen)
  useEffect(() => { latest.current = onSeen })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        latest.current(el)
      },
      { rootMargin: '0px 0px -14% 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return ref
}

/**
 * Loads its content in when it scrolls into view. With `each`, the children
 * load one after another (give them `order(i)` as their style). The content is
 * always in the page, and visible without JavaScript: see globals.css.
 */
export function Reveal({
  as: Tag = 'div',
  each = false,
  className,
  children,
  style,
}: {
  as?: 'div' | 'ul' | 'ol' | 'dl' | 'section'
  each?: boolean
  className?: string
  children: ReactNode
  style?: CSSProperties
}) {
  const ref = useSeen<HTMLElement>((el) => { el.dataset.seen = '' })
  return (
    <Tag ref={ref as never} className={cn(each ? 'reveal-each' : 'reveal', className)} style={style}>
      {children}
    </Tag>
  )
}
