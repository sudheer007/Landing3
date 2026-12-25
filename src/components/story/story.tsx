import { Fragment } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUp } from 'lucide-react'
import { gloock } from '@/app/fonts/fonts'
import { ASK, PROMPT, REASONS, TALK } from '@/lib/example'
import { cn } from '@/lib/utils'
import { BEATS, MARKS, STEPS } from './beats'
import { Conductor } from './conductor'
import { Face, Robot } from './robot'
import { KEPT, Tape, Wave } from './tape'
import { AdTiles, PostTiles } from './tiles'
import './story.css'

/*
 * The homepage story: the AI you already pay for sits idle for three months.
 * Graycommit gives it two jobs, content and then ads, and in the fourth month
 * the money comes the other way. Everything here is ordinary page content, one
 * block after another. When motion is welcome, `.live` in story.css pins it to
 * the screen and conduct.ts runs it with the scroll, over the film in public/film.
 */

/** Words that can arrive one at a time. */
const Words = ({ children }: { children: string }) => (
  <>{children.split(' ').map((word, i) => <Fragment key={i}><span data-word>{word}</span>{' '}</Fragment>)}</>
)

/** A sentence that can be typed, a phrase at a time. */
function Typed({ phrases }: { phrases: readonly string[] }) {
  return (
    <p>
      <span className="sr-only">{phrases.join('')}</span>
      <span aria-hidden>
        {phrases.map((phrase) => <span key={phrase} data-phrase>{[...phrase].map((letter, i) => <span key={i} data-letter>{letter}</span>)}</span>)}
      </span>
    </p>
  )
}

/** The job, as Graycommit hands it to your AI. */
const Job = ({ number, children }: { number: 'one' | 'two'; children: string }) => (
  <div className="job">
    <Image src="/logo.png" alt="" width={22} height={22} />
    <span>Graycommit</span>
    <b>Job {number}: {children}</b>
  </div>
)

const Send = () => <span aria-hidden data-send className="send"><ArrowUp strokeWidth={2.4} /></span>

/** What you paid, month after month. */
const Rows = ({ april }: { april?: true }) => (
  <ol className="rows">
    {['January', 'February', 'March'].map((month) => <li key={month} data-row><b>{month}.</b> <span>You paid.</span></li>)}
    {april && <li data-row data-april><b>April.</b> <span>You got paid.</span></li>}
  </ol>
)

function Still({ name, alt }: { name: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- already the right size and format
  return <img src={`/film/${name}.webp`} alt={alt} width={2240} height={1400} loading="lazy" decoding="async" className="still picture" />
}

/** Where a menu link lands while the story is pinned. See `marks` in conduct.ts. */
const Mark = ({ name }: { name: keyof typeof MARKS }) => (
  <span data-mark={name} className="mark" style={{ top: `calc((100% - 100lvh) * ${MARKS[name] / BEATS})` }} />
)

function More({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="btn btn-line group">
      {children}
      <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </Link>
  )
}

export function Story() {
  const [be, remembered] = REASONS[0].ads[0].line.split(' ')
  return (
    <div id="top" data-story className="story" style={{ '--beats': BEATS } as React.CSSProperties}>
      <div data-stage className="stage">
        <section data-act="hero" className="act beside hero">
          <div data-words className="beside-words">
            <h1>Your AI is sitting idle.</h1>
            <p>You pay for ChatGPT or Claude every month. Graycommit gives it a job: making content and ads you can sell to businesses.</p>
            <div className="beside-ways">
              <Link href="/#start" className="btn btn-ink">Put it to work</Link>
              <Link href="/#content" className="btn btn-line">See how</Link>
            </div>
            <p className="beside-small">Free, no sign-up. Works with the AI you already have.</p>
          </div>
          <Robot picture="idle" className="still" alt="A giant black robot with a blinking text cursor for a face, slumped in front of a full moon. A person stands beside it, no taller than its shin." />
        </section>

        <section data-act="months" className="act beside">
          <div data-words className="beside-words">
            <Rows />
            <h2 data-nothing className="nothing">Three payments. Nothing&nbsp;back.</h2>
          </div>
        </section>

        <section id="content" data-act="job" className="act making">
          <h2 data-say="job" className="say"><Words>So give it a job.</Words></h2>
          <div data-box="job" className="box typing">
            <Job number="one">content</Job>
            <Typed phrases={[ASK]} />
            <span data-chip className="chip"><Wave from={KEPT[2][0]} to={KEPT[2][1]} className="chip-wave" />One conversation</span>
            <Send />
          </div>
          <Robot picture="awake" className="still" alt="The robot has lifted its head and looks straight at you, with the moon behind it." />
        </section>

        <section data-act="talk" className="act making">
          <blockquote className="said">
            {TALK.map(({ said, keep }) => <p key={said} data-said data-keep={keep}><Words>{said}</Words></p>)}
          </blockquote>
          <div data-box="talk" className="box recording">
            <span className="recording-label"><Face />Your AI picks the best lines</span>
            <Tape />
          </div>
          <Still name="voice" alt="A studio microphone on black water in front of the same moon." />
        </section>

        <section data-act="posts" className="act half">
          <div data-words className="half-words">
            <h2>One conversation. Twenty&nbsp;posts.</h2>
            <p>Your AI turns each good line into a week: a video, a carousel, a post, a story and an email. You check them, the client approves them, and you send the bill.</p>
            <More href="/playbooks/recordings-to-content">How to make content</More>
          </div>
          <PostTiles />
        </section>

        <section id="ads" data-act="ad" className="act making">
          <h2 data-say="next" className="say"><Words>Then give it another.</Words></h2>
          <div data-box="ad" className="box typing">
            <Job number="two">ads</Job>
            <Typed phrases={PROMPT} />
            <Send />
          </div>
          <Still name="final" alt="The finished ad: a glass perfume bottle on black water, filling the moon." />
        </section>
        <p data-line className={cn('ad-line', gloock.className)}><span>{be}</span> <span>{remembered}</span></p>

        <section data-act="sheet" className="act half">
          <div data-words className="half-words">
            <h2>One sentence. Twenty&nbsp;ads.</h2>
            <p>Nobody knows which ad will work, so a brand tests a batch and keeps the best one. Your AI makes the batch, you check every claim, and they pay for all twenty.</p>
            <More href="/playbooks/brand-campaigns">How to make ads</More>
          </div>
          <AdTiles />
        </section>

        <section data-act="paid" className="act beside">
          <div data-news className="beside-words paid">
            <div data-rows><Rows april /></div>
            <div data-win>
              <h2>Now it works for&nbsp;you.</h2>
              <p>Same subscription, same payment. The difference is that it has a job, and you’re the one who gets paid for the work.</p>
              <div className="beside-ways">
                <Link href="/#start" className="btn btn-ink">Put yours to work</Link>
              </div>
            </div>
          </div>
          <Robot picture="lifted" className="still" alt="The robot holds the person up on its palm in front of the moon, with both arms raised like a champion." />
        </section>

        <p className="stage-note">Made-up clients, AI-made pictures, no income promises.</p>
        <ol aria-hidden className="steps">
          {STEPS.map(({ name }) => <li key={name} data-step>{name}</li>)}
        </ol>
      </div>
      <Mark name="content" />
      <Mark name="ads" />
      <Conductor />
    </div>
  )
}
