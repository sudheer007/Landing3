import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import CURSOR from './cursor.json'

/**
 * The AI you already pay for: a giant with a text cursor for a face. The film
 * leaves the cursor out, so the page can draw it and let it blink. A place is
 * its middle, height and width as parts of the picture, and its tilt.
 */
const PICTURES = { idle: CURSOR.idle, awake: CURSOR.wake[CURSOR.wake.length - 1], lifted: CURSOR.lift[CURSOR.lift.length - 1] }

/** The picture is 1.6 times as wide as it's high. */
export const cursorAt = ([x, y, height, width, tilt]: number[]): CSSProperties => ({
  left: `${(x * 100).toFixed(2)}%`,
  top: `${(y * 100).toFixed(2)}%`,
  height: `${(height * 100).toFixed(2)}%`,
  width: `${(width * 62.5).toFixed(3)}%`,
  transform: `translate(-50%, -50%) rotate(${tilt}deg)`,
})

export function Robot({ picture, alt = '', className }: { picture: keyof typeof PICTURES; alt?: string; className?: string }) {
  return (
    <span className={cn('robot', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
      <img src={`/film/${picture}.webp`} alt={alt} width={2240} height={1400} loading="lazy" decoding="async" className="picture" />
      <i aria-hidden className="cursor" style={cursorAt(PICTURES[picture])} />
    </span>
  )
}

/** Its face, small: wherever your AI is the one at work. */
export function Face({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn('face', className)}>
      <path d="M12 1.5c5.4 0 8.6 3.8 8.6 9 0 6.4-3.9 12-8.6 12s-8.6-5.6-8.6-12c0-5.2 3.2-9 8.6-9z" fill="#000" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 7.2v7.6" stroke="currentColor" strokeWidth="2.6" className="face-cursor" />
    </svg>
  )
}
