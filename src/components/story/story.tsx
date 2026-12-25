import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { telgraf } from '@/app/fonts/fonts'
import { WEEKS } from '@/lib/example'
import { SIGNATURE } from '@/lib/pen/ink'
import { cn } from '@/lib/utils'
import { BEATS, MARKS } from './beats'
import { Conductor } from './conductor'
import { AdTiles, PenPicture, PostTiles, VOICE } from './tiles'
import './story.css'

/*
 * The homepage story: a pen is asked to be sold, becomes five full-screen ads,
 * then a wall of twenty, then a month of posts. Everything here is ordinary
 * page content, one block after another. When motion is welcome, `.live` in
 * story.css pins it to the screen and conduct.ts moves it with the scroll.
 */

function Ad({ id, anchor, number, reason, children }: { id: keyof typeof VOICE; anchor?: string; number: number; reason: string; children: React.ReactNode }) {
  return (
    <section id={anchor} data-act={id} aria-label={`Example ad ${number} of 20`} className={cn('act ad', `world-${id}`)}>
      {children}
      <p className="ad-note"><span>Ad {number} of 20</span><span>Reason to buy: {reason}</span></p>
    </section>
  )
}

/** Where a menu link lands while the story is pinned. See `marks` in conduct.ts. */
const Mark = ({ name }: { name: keyof typeof MARKS }) => (
  <span data-mark={name} className="mark" style={{ top: `calc((100% - 100lvh) * ${MARKS[name] / BEATS})` }} />
)

export function Story() {
  return (
    <div id="top" data-story className="story" style={{ '--beats': BEATS } as React.CSSProperties}>
      <div data-stage className="stage">
        <section data-act="hero" className="act hero">
          <h1 className={telgraf.className}>
            <span>Sell me</span> <span>this pen<i data-dot>.</i></span>
          </h1>
          <PenPicture className="still still-hero" />
          <div className="hero-words">
            <p>
              AI can sell it twenty ways, then talk about it for a month. Businesses pay for both. Learn to make ads and content with the AI you already have.
            </p>
            <div className="hero-ways">
              <Link href="/#offer" className="btn btn-ink">Write your first offer</Link>
              <Link href="/#ads" className="btn btn-line">Watch it sell</Link>
            </div>
            <p className="hero-small">Free to use. No sign-up, and no income promises.</p>
          </div>
          <p data-try aria-hidden className="hero-try">Try it: click and drag.</p>
        </section>

        <Ad id="office" anchor="ads" number={1} reason="worth stealing">
          <h2 className={cn('ad-line', VOICE.office)}>Somebody at work is going to steal this.</h2>
          <div data-spot="office" className="ad-spot"><PenPicture className="still -scale-x-100" /></div>
          <p data-told aria-hidden className={cn('ad-told', VOICE.office)}>Told you.</p>
        </Ad>

        <Ad id="exam" number={2} reason="keeps going">
          <h2 className={cn('ad-line', VOICE.exam)}>
            <span data-clock className="ad-clock">2:00 a.m.</span> Exam at nine. Still writing.
          </h2>
          <div data-spot="exam" className="ad-spot"><PenPicture className="still" /></div>
        </Ad>

        <Ad id="sign" number={3} reason="big moments">
          <h2 className={cn('ad-line', VOICE.sign)}>Don’t sign for your first home with the bank’s pen.</h2>
          <div data-spot="sign" className="ad-spot">
            <svg aria-hidden viewBox="0 0 600 200" className="still still-name"><path d={SIGNATURE} /></svg>
            <PenPicture className="still" /><span aria-hidden>Sign here</span>
          </div>
        </Ad>

        <Ad id="battery" number={4} reason="nothing to charge">
          <div aria-hidden data-level className="ad-level" />
          <h2 className={cn('ad-line', VOICE.battery)}>
            <span className="ad-percent">
              <span data-count aria-hidden>0</span>
              <span data-spot="battery" aria-hidden className="ad-spot"><i /><i /><PenPicture className="still" /></span>
              <span className="sr-only">0%</span>
            </span>
            <span className="ad-after">battery. Works perfectly.</span>
          </h2>
        </Ad>

        <Ad id="gift" number={5} reason="an easy gift">
          <div aria-hidden data-flap="left" className="ad-flap" />
          <div aria-hidden data-flap="right" className="ad-flap" />
          <div aria-hidden data-band="down" className="ad-band" />
          <div aria-hidden data-band="across" className="ad-band" />
          <h2 className={cn('ad-line', VOICE.gift)}>
            <span>For the person who said</span> <span>“don’t get me anything.”</span>
          </h2>
          <div data-spot="gift" className="ad-spot"><PenPicture className="still" /></div>
        </Ad>

        <section data-act="ads" className="act half">
          <div data-words className="half-words">
            <h2 className={telgraf.className}>One pen. Twenty&nbsp;ads.</h2>
            <p>Five reasons to buy, four versions of each. The brand runs them all and keeps the winner. You’re paid for the batch.</p>
            <Link href="/playbooks/brand-campaigns" className="btn btn-ink group">
              How to make them
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <AdTiles />
        </section>

        <section id="content" data-act="posts" className="act half">
          <div data-words className="half-words">
            <h2 className={telgraf.className}>One conversation. Twenty&nbsp;posts.</h2>
            <p>Interview the founder and record it. Each good answer becomes a week of posts, in their own words.</p>
            <ol aria-label="What the founder said" className="said">
              {WEEKS.map(({ said: [before, keep, after] }, i) => (
                <li key={keep} data-said>
                  <span className="sr-only">Week {i + 1}: </span>
                  “{before}<u data-keep>{keep}</u>{after}”
                </li>
              ))}
            </ol>
            <Link href="/playbooks/recordings-to-content" className="btn btn-ink group">
              How to make them
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <PostTiles />
        </section>

        <p className="stage-note">A made-up brand, to show the work.</p>
      </div>
      <Mark name="ads" />
      <Mark name="content" />
      <Conductor />
    </div>
  )
}
