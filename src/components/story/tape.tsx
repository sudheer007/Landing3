import type { CSSProperties } from 'react'
import { TALK } from '@/lib/example'

/** Where each line sits on the tape, from 0 to 1. A line takes as long as its words, plus a breath. */
const lengths = TALK.map(({ said }) => said.split(' ').length + 2.4)
const total = lengths.reduce((a, b) => a + b)
export const SPANS = lengths.map((length, i) => {
  const from = lengths.slice(0, i).reduce((a, b) => a + b, 0) / total
  return [from, from + (length - 1.6) / total] as const
})

const BARS = 150
/** The same waveform every time: loud in the middle of a word, quiet in a breath. */
const height = (i: number) => {
  const at = (i + 0.5) / BARS
  const line = SPANS.find(([from, to]) => at >= from && at <= to)
  if (!line) return 3
  const inside = (at - line[0]) / (line[1] - line[0])
  const word = 0.5 + 0.5 * Math.sin(i * 1.37 + Math.sin(i * 0.61) * 2)
  const breath = Math.min(1, inside * 7, (1 - inside) * 5 + 0.2)
  return 6 + 82 * breath * (0.2 + 0.8 * word) * (0.62 + 0.38 * Math.sin(i * 0.29 + 1))
}
const bars = (from = 0, to = 1) => {
  let d = ''
  for (let i = 0; i < BARS; i++) {
    const at = (i + 0.5) / BARS
    if (at < from || at > to) continue
    const h = height(i)
    d += `M${(at * 1000).toFixed(1)} ${(50 - h / 2).toFixed(1)}v${h.toFixed(1)}`
  }
  return d
}

/** The part of the tape between two moments. */
export function Wave({ from = 0, to = 1, className, style, ...rest }: { from?: number; to?: number; className?: string; style?: CSSProperties; [data: `data-${string}`]: string | number | undefined }) {
  return (
    <svg aria-hidden viewBox={`${(from * 1000).toFixed(1)} 0 ${((to - from) * 1000).toFixed(1)} 100`} preserveAspectRatio="none" className={className} style={style} {...rest}>
      <path d={bars(from, to)} />
    </svg>
  )
}

/** The kept lines' places on the tape, in order: one for each week of posts. */
export const KEPT = SPANS.filter((_, i) => TALK[i].keep)

/** The whole recording, with the lines worth keeping marked. */
export function Tape() {
  return (
    <div aria-hidden data-tape className="tape">
      <Wave className="tape-all" />
      <Wave data-played="" className="tape-played" />
      {KEPT.map(([from, to]) => (
        <Wave key={from} from={from} to={to} data-slice="" className="tape-kept" style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }} />
      ))}
      <i data-head className="tape-head" />
    </div>
  )
}
