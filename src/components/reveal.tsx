'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * A list whose lines draw themselves, one after another, when it's reached.
 * Give each item the class `rule` and `order(i)`. Only the lines move: the
 * words are always there. See `.rule` in globals.css.
 */
export function Reveal({ as: Tag = 'dl', className, children }: { as?: 'dl' | 'ul' | 'ol'; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      el.dataset.seen = ''
    }, { rootMargin: '0px 0px -12% 0px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <Tag ref={ref as never} className={cn('reveal', className)}>{children}</Tag>
}
