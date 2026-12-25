import type { CSSProperties } from 'react'
import { order } from '@/components/order'
import { cn } from '@/lib/utils'

/**
 * A line whose words light up one by one: as it scrolls through the screen, or
 * when the page opens. See `.lit` and `.lit-open` in globals.css.
 */
export function LitText({
  as: Tag = 'h2',
  on = 'scroll',
  text,
  className,
}: {
  as?: 'h1' | 'h2' | 'p'
  on?: 'scroll' | 'open'
  text: string
  className?: string
}) {
  // Each word keeps the space after it, including non-breaking ones.
  const words = text.match(/\S+\s*/g) ?? []
  return (
    <Tag className={cn(on === 'scroll' ? 'lit' : 'lit-open', className)} style={{ '--n': words.length } as CSSProperties}>
      {words.map((word, i) => (
        <span key={i} style={order(i)}>{word}</span>
      ))}
    </Tag>
  )
}
