import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ChangeAWord } from '@/components/change-a-word'
import { GoRecord } from '@/components/go-record'
import { OfferBuilder } from '@/components/offer-builder'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { Story } from '@/components/story/story'
import { GO_PATH, GO_TAGLINE } from '@/lib/site'
import { PLAYBOOKS } from '@/lib/playbooks'
import { cn } from '@/lib/utils'

/*
 * The homepage: getting paid for ads and content made with AI. Never promise,
 * estimate or show earnings, and keep Graycommit Go separate: a research tool
 * is not a way to make money.
 */

const ANSWERS = [
  ['Will I make money?', 'We can’t promise that. It depends on your skill, your clients and the hours you put in. Graycommit makes the start shorter, not certain.'],
  ['Why ads and content?', 'Businesses already pay well for both, and need more every month. Neither needs code, and AI does the slow part: the twenty versions nobody has time to make.'],
  ['Which AI do I need?', 'Any general AI chat subscription you already have. For ads, one that can also make pictures helps. The prompts are plain text and aren’t tied to one product.'],
  ['Will my pictures look like these?', 'It depends on your AI and on how well you describe what you want. We had an AI build these as 3D scenes. Image tools work from a sentence, and usually take a few tries.'],
  ['Am I allowed to charge for the work?', 'Read your plan’s terms on commercial use first. Charge for the finished work, never for access to your account.'],
  ['Should I tell the client I use AI?', 'Yes. Say what the AI does and what you check. Some platforms also ask you to label AI pictures and video.'],
  ['What if the AI is wrong?', 'It will be, sometimes. Your name is on the work, so each playbook lists what you must check yourself.'],
  ['How do I get paid in dollars?', 'Quote in dollars when your client is abroad, and agree how they’ll pay before you start. Which payment services you can use, and what tax and paperwork apply, depends on your country, so ask your bank or an accountant.'],
  ['Can I put client data in?', 'Only with the client’s permission. Take out names and private details, and check your plan’s data settings.'],
]

const NEXT = [
  ['Send it to five people you know.', 'A stranger needs a reason to trust you. Someone you know needs a reason to reply.'],
  ['No reply? Change who you ask.', 'The same offer can be useless to one trade and overdue in another.'],
  ['Agree the price before you start.', 'Write down the date, the price and what’s included, then do the work.'],
]

export default function HomePage() {
  return (
    <main>
      <Story />

      <section className="pb-24 pt-24 lg:pb-40">
        <h2 className="h2 px-5 text-center">Your turn. Change a word.</h2>
        <ChangeAWord />
      </section>

      <section id="jobs" className="scroll-mt-20 py-16 lg:py-24">
        <div className="wrap">
          <h2 className="h1 max-w-[7em]">Two jobs. One AI subscription.</h2>
        </div>
        {PLAYBOOKS.map((p, i) => (
          <article key={p.slug} className="relative overflow-x-clip pt-14 lg:pt-24">
            <div className="wrap grid items-center gap-x-20 gap-y-2 lg:grid-cols-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
              <img src={`/film/${p.short === 'Ads' ? 'final' : 'voice'}.webp`} alt="" width={2240} height={1400} loading="lazy" decoding="async" className={cn('picture max-w-none justify-self-center max-lg:w-[150%] lg:w-[132%]', i % 2 === 1 && 'lg:order-1')} />
              <div className="relative">
                <h3 className="text-[clamp(60px,8vw,120px)] font-medium leading-[0.9] tracking-[-0.06em] text-ink">{p.short}</h3>
                <p className="mt-6 max-w-[27em] text-xl leading-8">{p.deliverable}</p>
                <Reveal className="mt-10 grid gap-x-10 gap-y-8 leading-7 sm:grid-cols-2">
                  <div style={order(0)} className="rule pt-5"><dt className="font-semibold text-ink">Who pays</dt><dd className="mt-2 text-soft">{p.buyer}</dd></div>
                  <div style={order(1)} className="rule pt-5"><dt className="font-semibold text-ink">Why it pays well</dt><dd className="mt-2 text-soft">{p.why}</dd></div>
                  <div style={order(2)} className="rule pt-5"><dt className="font-semibold text-ink">The AI’s part</dt><dd className="mt-2 text-soft"><ul className="space-y-2">{p.ai.map((x) => <li key={x}>{x}.</li>)}</ul></dd></div>
                  <div style={order(3)} className="rule pt-5"><dt className="font-semibold text-ink">Your part</dt><dd className="mt-2 text-soft"><ul className="space-y-2">{p.yours.map((x) => <li key={x}>{x}.</li>)}</ul></dd></div>
                </Reveal>
                <Link href={`/playbooks/${p.slug}`} className="btn btn-line group mt-10">
                  Open the {p.short.toLowerCase()} playbook
                  <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section id="offer" className="scroll-mt-0 overflow-x-clip pb-24 pt-28 lg:pb-36 lg:pt-40">
        <div className="wrap">
          <h2 className="text-xl font-medium text-soft">Write your first message</h2>
          <div className="mt-5"><OfferBuilder /></div>
          <Reveal as="ol" className="mt-20 grid gap-x-10 gap-y-9 sm:grid-cols-3 lg:mt-28">
            {NEXT.map(([title, text], i) => (
              <li key={title} style={order(i)} className="rule pt-6">
                <h3 className="h3 text-balance">{title}</h3>
                <p className="mt-2 text-lg leading-8 text-soft">{text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="py-24 lg:py-36">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <h2 className="h2 lg:sticky lg:top-28 lg:self-start">Straight answers</h2>
          <dl className="divide-y divide-line">
            {ANSWERS.map(([q, a]) => (
              <div key={q} className="py-7 first:pt-0 lg:first:pt-2">
                <dt className="h3">{q}</dt>
                <dd className="mt-2 max-w-2xl text-lg leading-8 text-soft">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="products" className="scroll-mt-20 py-24 lg:py-36">
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <h2 className="text-xl font-medium text-soft">Also from us</h2>
            <h3 className="h2 mt-3">Graycommit Go</h3>
            <p className="mt-6 text-xl leading-8">{GO_TAGLINE}</p>
            <p className="mt-4 max-w-lg text-lg leading-8 text-soft">
              Filings, ownership, results, dividends and sector context for Indian and US stocks, organised around the companies you follow. It’s a separate research tool, not part of the paid work above.
            </p>
            <Link href={GO_PATH} className="btn btn-line group mt-8">
              See Graycommit Go
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <SebiDisclaimer className="mt-6 max-w-lg text-soft" />
          </div>
          <GoRecord />
        </div>
      </section>

      <section className="relative overflow-hidden pt-24 text-center lg:pt-28">
        <div className="wrap relative z-[1]">
          <h2 className="h1">Who’s your first client?</h2>
          <Link href="/#offer" className="btn btn-ink mt-9">Write your first message</Link>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
        <img src="/film/close.webp" alt="A kettlebell, a perfume bottle and a cup of coffee, side by side on black water in front of a huge moon." width={1920} height={1080} loading="lazy" decoding="async" className="relative left-1/2 mt-4 block h-auto w-[max(820px,min(100%,(100svh-310px)*1.78))] max-w-none -translate-x-1/2 lg:mt-0" />
      </section>
    </main>
  )
}
