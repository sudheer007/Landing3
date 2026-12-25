import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { EarnLedger } from '@/components/earn-ledger'
import { WatchAlerts, WindowFrame } from '@/components/go-showcase'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { telgraf } from '@/app/fonts/fonts'
import { GO_PATH, GO_TAGLINE } from '@/lib/site'
import { PLAYBOOKS } from '@/lib/playbooks'
import { cn } from '@/lib/utils'

/*
 * The homepage is about paid work done with an AI subscription people already
 * have. Never promise, estimate or show earnings, and keep Graycommit Go
 * separate: a research tool is not a way to make money.
 */

const SHIFTS = [
  ['Tidy up your own emails', 'Write the replies a clinic sends 40 times a week'],
  ['Summarise an article for yourself', 'Summarise 300 reviews for the owner who never reads them'],
  ['Ask for business ideas', 'Finish one sample and show it to someone who’d pay'],
  ['Start from a blank chat each time', 'Keep a prompt, a checklist and a template you reuse'],
]

const FIRST_WEEK = [
  ['Pick one playbook', 'Choose the one where you already know a possible buyer by name.'],
  ['Make one real sample', 'Use real material, not a made-up example. Check every line yourself.'],
  ['Show it to five people', 'Ask what they’d change and whether they’d pay to have it done.'],
  ['Charge for the next one', 'Agree the price, the date and what’s included before you start.'],
]

const LIMITS = [
  ['Will I make money?', 'We can’t promise that. It depends on your skill, your buyers and the hours you put in. The playbooks make the start shorter, not certain.'],
  ['Which AI do I need?', 'Any general AI chat subscription you already have. The prompts are plain text and aren’t tied to one product.'],
  ['Am I allowed to sell the work?', 'Read your plan’s terms on commercial use first. Sell your finished work, never access to your account.'],
  ['What if the AI is wrong?', 'It will be, sometimes. Your name is on the work, so each playbook lists what you must check yourself.'],
  ['Can I put client data in?', 'Only with the client’s permission. Take out names and private details, and check your plan’s data settings.'],
]

const h2 = cn(telgraf.className, 'max-w-3xl text-[clamp(30px,4vw,46px)] leading-[1.08] tracking-[-0.02em] text-balance')
const wrap = 'mx-auto max-w-7xl px-5 sm:px-6 lg:px-8'

export default function HomePage() {
  return (
    <main className="bg-white text-ink">
      <section className="bg-brand pb-16 pt-28 text-white lg:pb-24 lg:pt-36">
        <div className={cn(wrap, 'grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16')}>
          <div>
            <h1 className={cn(telgraf.className, 'text-[clamp(40px,5.6vw,76px)] leading-[1] tracking-[-0.035em] text-balance')}>
              You already pay for AI. Put it to paid work.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8">
              Most AI subscriptions end up polishing emails. Graycommit shows you the few high-leverage jobs that other people will pay for, with the steps and prompts to do them on the plan you already have.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/#playbooks" className="inline-flex min-h-12 items-center rounded-md bg-white px-6 font-semibold text-brand hover:bg-wash focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Choose a playbook
              </Link>
              <span className="text-[15px]">Free to read, no sign-up</span>
            </div>
          </div>
          <EarnLedger />
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className={wrap}>
          <h2 className={h2}>The same subscription, pointed at someone else&apos;s problem</h2>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-soft">
            High-leverage work has a buyer, and you can reuse most of it the next time. The hours stay the same. What changes is who the result is for.
          </p>
          <div className="mt-10 grid gap-x-10 text-lg leading-7 md:grid-cols-2">
            <h3 className="hidden pb-3 font-semibold text-soft md:block">Helps only you</h3>
            <h3 className="hidden pb-3 font-semibold md:block">Someone would pay for it</h3>
            {SHIFTS.map(([low, high]) => (
              <div key={low} className="grid gap-1 border-t border-line py-5 md:col-span-2 md:grid-cols-2 md:gap-x-10">
                <p className="text-soft"><span className="sr-only">Instead of: </span>{low}</p>
                <p className="flex gap-3 font-medium"><ArrowRight aria-hidden className="mt-1 h-5 w-5 shrink-0 text-brand md:-ml-8" />{high}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="playbooks" className="scroll-mt-16 bg-wash py-20 lg:py-28">
        <div className={wrap}>
          <h2 className={h2}>Six jobs worth your subscription</h2>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-soft">
            Each playbook says who buys it, what you hand over, the steps, a prompt to copy and the parts you must do yourself.
          </p>
          <ul className="mt-10 border-b border-[#b9c1ca]">
            {PLAYBOOKS.map((p) => (
              <li key={p.slug} className="border-t border-[#b9c1ca]">
                <Link href={`/playbooks/${p.slug}`} className="group grid gap-2 py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand md:grid-cols-[1fr_1.2fr_auto] md:items-center md:gap-10">
                  <h3 className="text-xl font-semibold leading-7 text-balance group-hover:text-brand">{p.title}</h3>
                  <p className="leading-7 text-soft">{p.summary}</p>
                  <ArrowRight aria-hidden className="hidden h-6 w-6 text-brand md:block" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className={wrap}>
          <h2 className={h2}>Your first week</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FIRST_WEEK.map(([title, text], i) => (
              <li key={title} className="border-t-4 border-brand pt-5">
                <h3 className="text-xl font-semibold">{i + 1}. {title}</h3>
                <p className="mt-2 leading-7 text-soft">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="products" className="scroll-mt-16 bg-night py-20 text-white lg:py-28">
        <div className={wrap}>
          <h2 className={h2}>Products</h2>
          <div className="mt-10 grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
            <div>
              <h3 className={cn(telgraf.className, 'text-[clamp(26px,3vw,36px)] leading-tight tracking-[-0.02em]')}>Graycommit Go</h3>
              <p className="mt-4 text-xl leading-8">{GO_TAGLINE}</p>
              <p className="mt-4 leading-7 text-zinc-300">
                Filings, ownership, results, dividends and sector context for Indian and US stocks, organised around the companies you follow. It&apos;s a separate research tool, not one of the playbooks.
              </p>
              <Link href={GO_PATH} className="mt-7 inline-flex min-h-12 items-center rounded-md bg-white px-6 font-semibold text-ink hover:bg-wash focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                See Graycommit Go
              </Link>
              <SebiDisclaimer className="mt-6 max-w-lg text-zinc-400" />
            </div>
            <WindowFrame title="Portfolio Watch"><WatchAlerts /></WindowFrame>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className={cn(wrap, 'grid gap-10 lg:grid-cols-[1fr_1.6fr]')}>
          <h2 className={h2}>Before you start</h2>
          <dl>
            {LIMITS.map(([q, a]) => (
              <div key={q} className="border-t border-line py-6">
                <dt className="text-lg font-semibold">{q}</dt>
                <dd className="mt-1.5 max-w-2xl leading-7 text-soft">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  )
}
