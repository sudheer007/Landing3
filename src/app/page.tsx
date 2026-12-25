import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { GoRecord } from '@/components/go-record'
import { LevelStack } from '@/components/levels'
import { LightStage, type StageScene } from '@/components/light-stage'
import { LitText } from '@/components/lit-text'
import { OfferBuilder } from '@/components/offer-builder'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { telgraf } from '@/app/fonts/fonts'
import { GO_PATH, GO_TAGLINE } from '@/lib/site'
import { PLAYBOOKS } from '@/lib/playbooks'
import { cn } from '@/lib/utils'

/*
 * The homepage: turning an AI subscription into paid work. Never promise,
 * estimate or show earnings, and keep Graycommit Go separate: a research tool
 * is not a way to make money. Colour carries meaning: blue is the AI working,
 * warm is what somebody pays for.
 */

const SCENES: StageScene[] = [
  { id: 'top', shape: 'orb' },
  { id: 'idea', shape: 'dust' },
  ...PLAYBOOKS.map((p) => ({ id: p.slug, shape: p.shape, label: p.short })),
  { id: 'paid', shape: 'dollar', label: 'Paid' },
]

const ANSWERS = [
  ['Will I make money?', 'We can’t promise that. It depends on your skill, your buyers and the hours you put in. Graycommit makes the start shorter, not certain.'],
  ['Why these six jobs?', 'Each one sits close to the buyer’s own income: ads, sales, reputation and contracts. Businesses already have budgets for that work, and none of it needs code.'],
  ['Is today’s AI really superintelligence?', 'Not by the strict meaning, which is better than people at everything. It already reads, drafts and compares faster than any of us, and that’s enough for the jobs here.'],
  ['How do I get paid in dollars?', 'Quote in dollars when your client is abroad, and agree how they’ll pay before you start. Which payment services you can use, and what tax and paperwork apply, depends on your country, so ask your bank or an accountant.'],
  ['Which AI do I need?', 'Any general AI chat subscription you already have. The prompts are plain text and aren’t tied to one product. Upgrade only when a paid job needs it.'],
  ['Am I allowed to sell the work?', 'Read your plan’s terms on commercial use first. Sell your finished work, never access to your account.'],
  ['What if the AI is wrong?', 'It will be, sometimes. Your name is on the work, so each playbook lists what you must check yourself.'],
  ['Can I put client data in?', 'Only with the client’s permission. Take out names and private details, and check your plan’s data settings.'],
]

const h2 = cn(telgraf.className, 'h2')

export default function HomePage() {
  return (
    <main>
      <LightStage scenes={SCENES}>
        <section className="scene">
          <div className="wrap">
            <LitText
              as="h1"
              on="open"
              className={cn(telgraf.className, 'text-[clamp(31px,8.6vw,56px)] leading-[0.98] tracking-[-0.04em] text-balance sm:text-[clamp(56px,6.3vw,98px)]')}
              text={'Make superintelligence earn\u00a0you\u00a0dollars'}
            />
            <p className="mt-5 max-w-[30rem] text-[17px] leading-7 text-soft sm:mt-6 sm:text-xl sm:leading-9">
              You already pay for an AI that can read, write, plan and analyse all day. Graycommit shows you the work businesses pay well for, and how to deliver it on the plan you have.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
              <Link href="/#offer" className="btn btn-warm">Write your first offer</Link>
              <Link href="/#playbooks" className="btn btn-quiet">See the six jobs</Link>
            </div>
            <p className="mt-4 text-sm text-soft sm:mt-5 sm:text-[15px]">Free to use. No sign-up, and no income promises.</p>
          </div>
        </section>

        <section className="scene !items-center !pb-0">
          <div className="wrap">
            <LitText
              className={cn(telgraf.className, 'max-w-5xl text-[clamp(34px,6.4vw,88px)] leading-[1.02] tracking-[-0.035em] text-balance')}
              text="On its own, intelligence pays nothing. It has to become something a person needs done."
            />
            <p className="mt-8 max-w-xl text-lg leading-8 text-soft sm:mt-10 sm:text-xl sm:leading-9">
              Here are six jobs businesses already pay well for. <span className="text-sky">Blue light is the AI working.</span> <span className="text-peach">Warm light is what somebody pays for.</span>
            </p>
          </div>
        </section>

        {PLAYBOOKS.map((p, i) => (
          <section key={p.slug} id={i === 0 ? 'playbooks' : undefined} className="scene">
            <div id={p.slug} className="wrap">
              <div className="max-w-[33rem]">
                <h3 className={cn(telgraf.className, 'text-[clamp(29px,4.3vw,58px)] leading-[1.03] tracking-[-0.03em] text-balance')}>{p.title}</h3>
                <p className="mt-4 text-lg leading-8 text-soft sm:mt-6">{p.summary}</p>
                <p className="mt-4 leading-7 text-peach"><span className="font-semibold">Why it pays well:</span> {p.why}</p>
                <Link href={`/playbooks/${p.slug}`} className="btn btn-quiet group mt-6">
                  Open the playbook
                  <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </section>
        ))}

        <section className="scene">
          <div id="paid" className="wrap">
            <div className="max-w-2xl">
              <h2 className={h2}>Same intelligence. Now somebody pays for it.</h2>
              <p className="mt-6 max-w-lg text-lg leading-8 sm:text-xl sm:leading-9">
                Pick a job, name a buyer and set your price. You’ll leave with a message you can send today.
              </p>
            </div>
          </div>
        </section>
      </LightStage>

      <section id="offer" className="relative scroll-mt-16 bg-gradient-to-b from-[#ff8a5e] via-peach to-dawn pb-24 pt-20 text-ink lg:pb-36 lg:pt-28">
        <div className="wrap">
          <h2 className={h2}>Write your first offer</h2>
          <div className="mt-12"><OfferBuilder /></div>
          <Reveal as="ol" each className="mt-14 grid gap-x-10 gap-y-6 sm:grid-cols-3">
            {[
              ['Send it to five people you know.', 'A stranger needs a reason to trust you. Someone you know needs a reason to reply.'],
              ['No reply? Change the buyer first.', 'The same offer can be useless to one trade and overdue in another.'],
              ['Agree the price before you start.', 'Write down the date, the price and what’s included, then do the work.'],
            ].map(([title, text], i) => (
              <li key={title} style={order(i)} className="border-t-2 border-ink pt-4">
                <h3 className="text-xl font-semibold text-balance">{title}</h3>
                <p className="mt-2 leading-7">{text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="levels" className="relative -mt-12 scroll-mt-16 rounded-t-[48px] bg-void pb-24 pt-20 lg:pb-36 lg:pt-32">
        <div className="wrap">
          <Reveal>
            <h2 className={h2}>Then let the AI do more of the hours</h2>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-soft sm:text-xl sm:leading-9">
              Your first sale trades time for money. Each level after that hands more of the work over. Stop wherever it works for you.
            </p>
          </Reveal>
          <div className="mt-14"><LevelStack playbook={PLAYBOOKS[0]} /></div>
        </div>
      </section>

      <section id="products" className="scroll-mt-16 bg-deep py-24 lg:py-36">
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Reveal>
            <h2 className="text-xl font-semibold text-sky">Products</h2>
            <h3 className={cn(h2, 'mt-3')}>Graycommit Go</h3>
            <p className="mt-6 text-xl leading-9">{GO_TAGLINE}</p>
            <p className="mt-4 max-w-lg text-lg leading-8 text-soft">
              Filings, ownership, results, dividends and sector context for Indian and US stocks, organised around the companies you follow. It’s a separate research tool, not one of the paid jobs above.
            </p>
            <Link href={GO_PATH} className="btn btn-quiet group mt-8">
              See Graycommit Go
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <SebiDisclaimer className="mt-6 max-w-lg" />
          </Reveal>
          <GoRecord />
        </div>
      </section>

      <section className="py-24 lg:py-36">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <h2 className={cn(h2, 'lg:sticky lg:top-28 lg:self-start')}>Straight answers</h2>
          <dl>
            {ANSWERS.map(([q, a]) => (
              <Reveal key={q} className="border-t border-line py-7">
                <dt className="text-xl font-semibold">{q}</dt>
                <dd className="mt-2 max-w-2xl text-lg leading-8 text-soft">{a}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="relative overflow-hidden pb-[calc(clamp(56px,11vw,290px)+clamp(150px,14vw,240px))] pt-8 text-center">
        <div aria-hidden className="horizon" />
        <Reveal className="wrap relative">
          <h2 className={cn(h2, 'mx-auto')}>Your AI is already paid for. Give it a job.</h2>
          <Link href="/#offer" className="btn btn-warm mt-9">Write your first offer</Link>
        </Reveal>
      </section>
    </main>
  )
}
