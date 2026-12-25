import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { ChangeAWord } from '@/components/change-a-word'
import { GoRecord } from '@/components/go-record'
import { Headline } from '@/components/headline'
import { Launcher } from '@/components/launcher'
import { OfferBuilder } from '@/components/offer-builder'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { Face, Robot } from '@/components/story/robot'
import { Story } from '@/components/story/story'
import { GO_PATH, GO_TAGLINE } from '@/lib/site'
import { PLAYBOOKS } from '@/lib/playbooks'

/*
 * The homepage: the AI subscription somebody already pays for gets a job, and
 * they get paid for the work. Content first, then ads. Never promise, estimate
 * or show earnings, and keep Graycommit Go separate: a research tool is not a
 * way to make money.
 */

const ANSWERS = [
  ['Will I make money?', 'We can’t promise that. It depends on your skill, your clients and the hours you put in. What we can do is make sure the AI you pay for has something worth doing.'],
  ['Which AI do I need?', 'The one you already pay for: ChatGPT, Claude, Gemini or another AI chat. The jobs are plain text and work in any of them. Ads also need pictures. If your AI can’t make those, use its descriptions with one that can.'],
  ['Do you need my login?', 'No, and never give it to anyone. You copy a job from here and paste it into your own AI. We aren’t connected to OpenAI, Anthropic or Google.'],
  ['Why content and ads?', 'Businesses already pay well for both, and need more every month. Neither needs code, and AI does the slow part: the twenty versions nobody has time to make.'],
  ['Am I allowed to charge for the work?', 'Read your plan’s terms on commercial use first. Charge for the finished work, never for access to your account.'],
  ['Should I tell the client I use AI?', 'Yes. Say what the AI does and what you check. Some platforms also ask you to label AI pictures and video.'],
  ['What if the AI is wrong?', 'It will be, sometimes. Your name is on the work, so each playbook lists what you must check yourself.'],
  ['Will my pictures look like these?', 'It depends on your AI and on how well you describe what you want. We had an AI build these as 3D scenes. Image tools work from a sentence, and usually take a few tries.'],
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

      <section id="start" className="scroll-mt-4 overflow-x-clip pb-24 pt-28 lg:pb-36 lg:pt-40">
        <div className="wrap">
          <h2 className="text-xl font-medium text-soft">Put yours to work</h2>
          <div className="loom mt-5"><Launcher /></div>
        </div>
      </section>

      <section id="jobs" className="scroll-mt-20 py-16 lg:py-24">
        <div className="wrap">
          <Headline className="h1 max-w-[7em]">Two jobs. One AI subscription.</Headline>
        </div>
        {/* On a wide screen the second job slides over the first. */}
        <div className="wrap panels mt-12 lg:mt-20">
          {PLAYBOOKS.map((p) => (
            <article key={p.slug} className="panel relative isolate overflow-hidden rounded-[32px] border border-line bg-black lg:rounded-[44px]">
              {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
              <img src={`/film/${p.short === 'Ads' ? 'final' : 'voice'}.webp`} alt="" width={2240} height={1400} loading="lazy" decoding="async" className="picture relative left-1/2 -z-[1] w-[150%] max-w-none -translate-x-1/2 sm:w-[120%] lg:absolute lg:left-[59%] lg:top-1/2 lg:h-[min(94%,57vw)] lg:w-auto lg:-translate-x-[28%] lg:-translate-y-1/2" />
              <div className="px-5 pb-8 sm:px-10 lg:flex lg:min-h-[min(100svh-120px,760px)] lg:w-[57%] lg:flex-col lg:justify-center lg:px-16 lg:py-14">
                <h3 className="text-[clamp(60px,8.4vw,132px)] font-medium leading-[0.9] tracking-[-0.06em] text-ink">{p.short}</h3>
                <p className="mt-6 max-w-[27em] text-xl leading-8">{p.deliverable}</p>
                <Reveal className="mt-8 grid gap-x-10 gap-y-7 leading-7 sm:grid-cols-2">
                  <div style={order(0)} className="rule pt-5"><dt className="flex items-center gap-2.5 font-semibold text-ink"><Face />Your AI’s part</dt><dd className="mt-2 text-soft"><ul className="space-y-2">{p.ai.map((x) => <li key={x}>{x}.</li>)}</ul></dd></div>
                  <div style={order(1)} className="rule pt-5"><dt className="font-semibold text-ink">Your part</dt><dd className="mt-2 text-soft"><ul className="space-y-2">{p.yours.map((x) => <li key={x}>{x}.</li>)}</ul></dd></div>
                  <div style={order(2)} className="rule pt-5 sm:col-span-2"><dt className="font-semibold text-ink">Who pays you</dt><dd className="mt-2 text-soft">{p.buyer}</dd></div>
                </Reveal>
                <Link href={`/playbooks/${p.slug}`} className="btn btn-line group mt-8 self-start">
                  Open the {p.short.toLowerCase()} playbook
                  <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="pt-28 lg:pt-44">
          <Headline as="h3" className="h2 px-5 text-center">Try it. Change a word.</Headline>
          <ChangeAWord />
        </div>
      </section>

      <section className="relative overflow-hidden pt-24 text-center lg:pt-36">
        <div className="wrap relative z-[1]">
          <Headline className="h1">Now find who pays for it.</Headline>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
        <img src="/film/close.webp" alt="A kettlebell, a perfume bottle and a cup of coffee, side by side on black water in front of a huge moon." width={1920} height={1080} loading="lazy" decoding="async" className="relative left-1/2 -ml-[max(410px,min(50%,(100svh-240px)*0.89))] block h-auto w-[max(820px,min(100%,(100svh-240px)*1.78))] max-w-none drift" />
      </section>

      <section id="offer" className="scroll-mt-0 overflow-x-clip pb-24 pt-24 lg:pb-36 lg:pt-28">
        <div className="wrap">
          <h2 className="text-xl font-medium text-soft">Write your first message</h2>
          <div className="loom mt-5"><OfferBuilder /></div>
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
          <Headline className="h2 lg:sticky lg:top-28 lg:self-start">Straight answers</Headline>
          <div className="divide-y divide-line border-y border-line">
            {ANSWERS.map(([q, a], i) => (
              <details key={q} open={i === 0} className="answer group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                  <h3 className="h3">{q}</h3>
                  <Plus aria-hidden className="h-6 w-6 shrink-0 text-ink transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="-mt-1 max-w-2xl pb-8 text-lg leading-8 text-soft">{a}</p>
              </details>
            ))}
          </div>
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

      <section className="relative overflow-hidden text-center">
        <div className="relative left-1/2 -ml-[max(370px,min(50%,72svh))] w-[max(740px,min(100%,144svh))]">
          <Robot picture="awake" className="drift" alt="The giant robot looking straight at you, its cursor blinking, with the moon behind its head." />
        </div>
        <div className="wrap relative z-[1] -mt-[150px] pb-20 lg:-mt-[31svh] lg:pb-24">
          <Headline className="h1">It’s ready when you are.</Headline>
          <Link href="/#start" className="btn btn-ink mt-9">Put it to work</Link>
        </div>
      </section>
    </main>
  )
}
