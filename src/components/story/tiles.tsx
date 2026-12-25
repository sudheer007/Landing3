import type { CSSProperties } from 'react'
import { gloock, shrikhand, telgraf } from '@/app/fonts/fonts'
import { DAYS, REASONS, WEEKS, type Ad } from '@/lib/example'
import { cn } from '@/lib/utils'
import { Sideways } from './sideways'

/** Each of the five reasons has its own colours (story.css) and its own typeface. */
export const VOICE = {
  office: telgraf.className,
  exam: 'font-extralight',
  sign: gloock.className,
  battery: telgraf.className,
  gift: shrikhand.className,
} as const

/** The pen as a picture, tip to the left. For small ads, and wherever the moving pen can't run. */
export function PenPicture({ className, style }: { className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- one small file, used many times at many angles
  return <img src="/pen/pen.webp" alt="" width={1400} height={216} decoding="async" className={className} style={style} />
}

/** Smaller letters for a long line, or a long word. */
const long = (line: string) => line.length > 38 || line.split(' ').some((word) => word.length > 11) || undefined

function AdTile({ id, ad }: { id: keyof typeof VOICE; ad: Ad }) {
  const [x, y, width, angle] = ad.pen
  return (
    <li data-tile className={cn('tile', `world-${id}`)}>
      <PenPicture className="tile-pen" style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, transform: `translate(-50%, -50%) rotate(${angle}deg)` }} />
      <span className={cn('tile-line', VOICE[id])} data-at={ad.at} data-long={long(ad.line)}>{ad.line}</span>
    </li>
  )
}

function PostTile({ kind, title }: { kind: (typeof DAYS)[number]['kind']; title: string }) {
  return (
    <li data-tile className={cn('tile post', `post-${kind.toLowerCase()}`)}>
      <span aria-hidden className="post-art" />
      <span className="sr-only">{kind}: </span>
      <span className={cn('tile-line', telgraf.className)} data-long={long(title)}>{title}</span>
    </li>
  )
}

/** Twenty ads: a column for each reason to buy, a row for each version. */
export function AdTiles() {
  return (
    <Sideways label="The twenty ads">
      <div data-tiles className="tiles">
        <div className="tiles-heads">{REASONS.map((r) => <p key={r.id}>{r.reason}</p>)}</div>
        <ol aria-label="Twenty ads for one pen" className="tiles-grid">
          {[0, 1, 2, 3].map((row) => REASONS.map((r) => <AdTile key={r.id + row} id={r.id} ad={r.ads[row]} />))}
        </ol>
      </div>
    </Sideways>
  )
}

/** Twenty posts: a column for each working day, a row for each week. */
export function PostTiles() {
  return (
    <Sideways label="The twenty posts">
      <div data-tiles className="tiles">
        <div className="tiles-heads">{DAYS.map((d) => <p key={d.day}><b>{d.day}</b> {d.kind}</p>)}</div>
        <ol aria-label="Twenty posts from one conversation" className="tiles-grid">
          {WEEKS.map((week) => week.posts.map((title, i) => <PostTile key={title} kind={DAYS[i].kind} title={title} />))}
        </ol>
      </div>
    </Sideways>
  )
}
