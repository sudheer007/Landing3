import { gloock } from '@/app/fonts/fonts'
import { DAYS, REASONS, WEEKS, type Ad } from '@/lib/example'
import { cn } from '@/lib/utils'
import { Sideways } from './sideways'
import { KEPT, Wave } from './tape'

/** Smaller letters for a long line. */
const long = (line: string, limit: number) => line.length > limit || undefined

const Picture = ({ src }: { src: string }) => (
  // eslint-disable-next-line @next/next/no-img-element -- small files, already the size they're shown at
  <img src={src} alt="" width={560} height={700} loading="lazy" decoding="async" />
)

function AdTile({ ad }: { ad: Ad }) {
  return (
    <li data-tile className="tile">
      <Picture src={`/film/ads/${String(ad.picture).padStart(2, '0')}.webp`} />
      <span className={cn('tile-line', gloock.className)} data-long={long(ad.line, 18)}>{ad.line}</span>
    </li>
  )
}

function PostTile({ kind, title, week }: { kind: (typeof DAYS)[number]['kind']; title: string; week: number }) {
  return (
    <li data-tile className={cn('tile post', `post-${kind.toLowerCase()}`)}>
      {kind === 'Video' && <Picture src={`/film/clips/${week}.webp`} />}
      <span aria-hidden className="post-art" />
      {kind === 'Video' && <Wave data-wave="" from={KEPT[week][0]} to={KEPT[week][1]} className="post-wave" />}
      <span className="sr-only">{kind}: </span>
      <span className={cn('tile-line', kind === 'Post' && gloock.className)} data-long={long(title, 30)}>{title}</span>
    </li>
  )
}

/** Twenty ads: a column for each reason to buy, a row for each version. */
export function AdTiles() {
  return (
    <Sideways label="The twenty ads">
      <div data-tiles className="tiles">
        <div className="tiles-heads">{REASONS.map((r) => <p key={r.reason}>{r.reason}</p>)}</div>
        <ol aria-label="Twenty ads for one bottle" className="tiles-grid">
          {[0, 1, 2, 3].map((row) => REASONS.map((r) => <AdTile key={r.ads[row].line} ad={r.ads[row]} />))}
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
          {WEEKS.map((week, w) => week.map((title, i) => <PostTile key={title} kind={DAYS[i].kind} title={title} week={w} />))}
        </ol>
      </div>
    </Sideways>
  )
}
