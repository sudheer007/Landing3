import { Fragment } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUp } from 'lucide-react'
import { gloock } from '@/app/fonts/fonts'
import { PROMPT, REASONS, TALK } from '@/lib/example'
import { cn } from '@/lib/utils'
import { BEATS, MARKS } from './beats'
import { Conductor } from './conductor'
import { Tape } from './tape'
import { AdTiles, PostTiles } from './tiles'
import './story.css'

/*
 * The homepage story, in two halves that rhyme. A sentence typed in a box
 * becomes an ad, then twenty. A conversation on tape becomes a month of posts.
 * Everything here is ordinary page content, one block after another. When
 * motion is welcome, `.live` in story.css pins it to the screen and conduct.ts
 * runs it with the scroll, over the film in public/film.
 */

/** Words that can arrive one at a time. */
const Words = ({ children }: { children: string }) => (
  <>{children.split(' ').map((word, i) => <Fragment key={i}><span data-word>{word}</span>{' '}</Fragment>)}</>
)

function Still({ name, alt = '', className }: { name: string; alt?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- already the right size and format
  return <img src={`/film/${name}.webp`} alt={alt} width={2240} height={1400} loading="lazy" decoding="async" className={cn('still picture', className)} />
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
        <section data-act="hero" className="act hero">
          <div className="hero-words">
            <h1>Get paid to make ads and content with AI.</h1>
            <p>Businesses need both every month, and you already pay for the AI. See how each one is made, then write to your first client.</p>
            <div className="hero-ways">
              <Link href="/#offer" className="btn btn-ink">Write your first message</Link>
              <Link href="/#ads" className="btn btn-line">See how it’s made</Link>
            </div>
            <p className="hero-small">Free to use. No sign-up, and no income promises.</p>
          </div>
          <Still name="hero" alt="A perfume bottle labelled “Your client”, standing on black water in front of a full moon." />
        </section>

        <section id="ads" data-act="ad" className="act making">
          <h2 data-say="ad" className="say"><Words>An ad starts as one sentence.</Words></h2>
          <div data-box="ad" className="box typing">
            <p>
              <span className="sr-only">{PROMPT.join('')}</span>
              <span aria-hidden>
                {PROMPT.map((phrase) => (
                  <span key={phrase} data-phrase>{[...phrase].map((letter, i) => <span key={i} data-letter>{letter}</span>)}</span>
                ))}
              </span>
            </p>
            <span aria-hidden data-send className="send"><ArrowUp strokeWidth={2.4} /></span>
          </div>
          <Still name="final" alt="The finished ad: the same bottle close up, filling the moon." />
        </section>
        <p data-line className={cn('ad-line', gloock.className)}><span>{be}</span> <span>{remembered}</span></p>

        <section data-act="sheet" className="act half">
          <div data-words className="half-words">
            <h2>One bottle. Twenty&nbsp;ads.</h2>
            <p>Nobody knows which ad will work, so a brand tests a batch and keeps the best one. You make the batch. That’s the first job.</p>
            <More href="/playbooks/brand-campaigns">How to make ads</More>
          </div>
          <AdTiles />
        </section>

        <section id="content" data-act="talk" className="act making">
          <h2 data-say="talk" className="say"><Words>A month of posts starts as one conversation.</Words></h2>
          <blockquote className="said">
            {TALK.map(({ said, keep }) => <p key={said} data-said data-keep={keep}><Words>{said}</Words></p>)}
          </blockquote>
          <div data-box="talk" className="box recording">
            <span className="recording-label"><i />Recording the founder</span>
            <Tape />
          </div>
          <Still name="voice" alt="A studio microphone on black water in front of the same moon." />
        </section>

        <section data-act="posts" className="act half">
          <div data-words className="half-words">
            <h2>One conversation. Twenty&nbsp;posts.</h2>
            <p>You ask the questions and press record. Each good answer becomes a week: a video, a carousel, a post, a story and an email. That’s the second job.</p>
            <More href="/playbooks/recordings-to-content">How to make content</More>
          </div>
          <PostTiles />
        </section>

        <p className="stage-note">The perfume is made up. AI made the pictures.</p>
      </div>
      <Mark name="ads" />
      <Mark name="content" />
      <Conductor />
    </div>
  )
}
