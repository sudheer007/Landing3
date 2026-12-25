import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { GoRecord } from '@/components/go-record'
import { OfferBuilder } from '@/components/offer-builder'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { Story } from '@/components/story/story'
import { PenPicture } from '@/components/story/tiles'
import { telgraf } from '@/app/fonts/fonts'
import { GO_PATH, GO_TAGLINE } from '@/lib/site'
import { PLAYBOOKS } from '@/lib/playbooks'
import { cn } from '@/lib/utils'

/*
 * The homepage: getting paid for ads and content made with AI. Never promise,
 * estimate or show earnings, and keep Graycommit Go separate: a research tool
 * is not a way to make money.
 */

const ANSWERS = [
  ['Will I make money?', 'We can’t promise that. It depends on your skill, your buyers and the hours you put in. Graycommit makes the start shorter, not certain.'],
  ['Why ads and content?', 'Businesses already pay well for both, and need more every month. Neither needs code, and AI does the slow part: the twenty versions nobody has time to make.'],
  ['Which AI do I need?', 'Any general AI chat subscription you already have. For ads, one that can also make pictures helps. The prompts are plain text and aren’t tied to one product.'],
  ['Am I allowed to sell the work?', 'Read your plan’s terms on commercial use first. Sell your finished work, never access to your account.'],
  ['Should I tell the client I use AI?', 'Yes. Say what the AI does and what you check. Some platforms also ask you to label AI pictures and video.'],
  ['What if the AI is wrong?', 'It will be, sometimes. Your name is on the work, so each playbook lists what you must check yourself.'],
  ['How do I get paid in dollars?', 'Quote in dollars when your client is abroad, and agree how they’ll pay before you start. Which payment services you can use, and what tax and paperwork apply, depends on your country, so ask your bank or an accountant.'],
  ['Can I put client data in?', 'Only with the client’s permission. Take out names and private details, and check your plan’s data settings.'],
]

const h2 = cn(telgraf.className, 'h2')

export default function HomePage() {
  return (
    <main>
      <Story />

      <section id="jobs" className="scroll-mt-20 pt-24 lg:pt-40">
        <div className="wrap">
          <h2 className={cn(h2, 'max-w-[11em] !text-[clamp(42px,8vw,124px)]')}>The AI holds the pen. You decide what it writes.</h2>
        </div>
        <div className="jobs">
          {PLAYBOOKS.map((p) => (
            <article key={p.slug} className={cn('job', p.short === 'Ads' ? 'world-office' : 'world-posts')}>
              <h3 className={cn(telgraf.className, 'text-[clamp(72px,10.4vw,164px)] leading-[0.84] tracking-[-0.06em]')}>{p.short}</h3>
              <p className="mt-7 max-w-[26em] text-xl font-medium leading-8">{p.deliverable}</p>
              <dl className="mt-10 grid gap-x-10 gap-y-7 text-lg leading-7 sm:grid-cols-2">
                <div><dt className="font-semibold">Who pays</dt><dd className="mt-1.5">{p.buyer}</dd></div>
                <div><dt className="font-semibold">Why it pays well</dt><dd className="mt-1.5">{p.why}</dd></div>
                <div><dt className="font-semibold">The AI’s part</dt><dd className="mt-1.5"><ul className="space-y-2">{p.ai.map((x) => <li key={x}>{x}.</li>)}</ul></dd></div>
                <div><dt className="font-semibold">Your part</dt><dd className="mt-1.5"><ul className="space-y-2">{p.yours.map((x) => <li key={x}>{x}.</li>)}</ul></dd></div>
              </dl>
              <Link href={`/playbooks/${p.slug}`} className="btn group mt-11 bg-night text-white hover:bg-white hover:text-night">
                Open the {p.short.toLowerCase()} playbook
                <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </article>
          ))}
          <PenPicture className="jobs-pen" />
        </div>
      </section>

      <section id="offer" className="on-ink overflow-x-clip scroll-mt-0 pb-24 pt-28 lg:pb-36 lg:pt-40">
        <div className="wrap">
          <h2 className="text-2xl font-semibold">Write your first offer</h2>
          <div className="mt-5"><OfferBuilder /></div>
          <Reveal as="ol" className="mt-20 grid gap-x-10 gap-y-9 sm:grid-cols-3 lg:mt-28">
            {[
              ['Send it to five people you know.', 'A stranger needs a reason to trust you. Someone you know needs a reason to reply.'],
              ['No reply? Change the buyer first.', 'The same offer can be useless to one trade and overdue in another.'],
              ['Agree the price before you start.', 'Write down the date, the price and what’s included, then do the work.'],
            ].map(([title, text], i) => (
              <li key={title} style={order(i)} className="rule pt-6">
                <h3 className="text-2xl font-semibold leading-8 text-balance">{title}</h3>
                <p className="mt-2 text-lg leading-8 text-soft">{text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="py-24 lg:py-40">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <h2 className={cn(h2, 'lg:sticky lg:top-28 lg:self-start')}>Straight answers</h2>
          <dl className="divide-y divide-line">
            {ANSWERS.map(([q, a]) => (
              <div key={q} className="py-7 first:pt-0 lg:first:pt-2">
                <dt className="text-2xl font-semibold leading-8">{q}</dt>
                <dd className="mt-2 max-w-2xl text-lg leading-8 text-soft">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="products" className="scroll-mt-20 bg-wash py-24 lg:py-36">
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <h2 className="text-2xl font-semibold">Also from us</h2>
            <h3 className={cn(h2, 'mt-3')}>Graycommit Go</h3>
            <p className="mt-6 text-xl font-medium leading-8">{GO_TAGLINE}</p>
            <p className="mt-4 max-w-lg text-lg leading-8">
              Filings, ownership, results, dividends and sector context for Indian and US stocks, organised around the companies you follow. It’s a separate research tool, not part of the paid work above.
            </p>
            <Link href={GO_PATH} className="btn btn-ink group mt-8">
              See Graycommit Go
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <SebiDisclaimer className="mt-6 max-w-lg !text-fg" />
          </div>
          <GoRecord />
        </div>
      </section>

      <section className="last night">
        <div className="wrap relative">
          <h2 className={cn(telgraf.className, 'text-[clamp(60px,14.6vw,224px)] leading-[0.86] tracking-[-0.055em]')}>The pen’s yours.</h2>
          <Link href="/#offer" className="btn mt-10 bg-white text-night hover:bg-wash hover:text-white lg:mt-14">Write your first offer</Link>
        </div>
        <PenPicture className="last-pen" />
      </section>
    </main>
  )
}
