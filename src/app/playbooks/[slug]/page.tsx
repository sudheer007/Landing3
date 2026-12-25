import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { CopyPrompt } from '@/components/copy-prompt'
import { OfferBuilder } from '@/components/offer-builder'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
import { AdTiles, PenPicture, PostTiles } from '@/components/story/tiles'
import '@/components/story/story.css'
import { telgraf } from '@/app/fonts/fonts'
import { PLAYBOOKS, playbook } from '@/lib/playbooks'
import { SITE_URL } from '@/lib/site'
import { cn } from '@/lib/utils'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => PLAYBOOKS.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = playbook((await params).slug)
  if (!p) return {}
  const url = `${SITE_URL}/playbooks/${p.slug}`
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: { type: 'article', siteName: 'Graycommit', locale: 'en_IN', title: p.title, description: p.summary, url },
    twitter: { title: p.title, description: p.summary },
  }
}

const h2 = cn(telgraf.className, 'h2')

export default async function PlaybookPage({ params }: Props) {
  const p = playbook((await params).slug)
  if (!p) notFound()
  const ads = p.short === 'Ads'
  const next = PLAYBOOKS[(PLAYBOOKS.indexOf(p) + 1) % PLAYBOOKS.length]
  const { again, monthly, kit } = p.growth

  return (
    <main>
      <section className={cn('relative overflow-hidden', ads ? 'world-office' : 'world-posts')}>
        <div className="wrap relative flex min-h-[88svh] flex-col justify-between gap-12 pb-10 pt-28 lg:min-h-[92svh] lg:pb-14 lg:pt-36">
          <h1 className={cn(telgraf.className, 'max-w-[9.4em] text-[clamp(46px,8.8vw,140px)] leading-[0.92] tracking-[-0.055em]')}>{p.title}</h1>
          <PenPicture className="w-[86%] self-end drop-shadow-[6px_14px_10px_rgb(13_15_36/0.34)] sm:w-[60%] lg:absolute lg:-right-[8%] lg:bottom-[15%] lg:w-[56%] lg:-rotate-[14deg]" />
          <div className="relative lg:max-w-[30rem]">
            <p className="text-xl font-medium leading-8">{p.summary}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#offer" className="btn bg-night text-white hover:bg-white hover:text-night">Write the message</a>
              <a href="#prompt" className="btn text-night shadow-[inset_0_0_0_2px_#0b0b14] hover:bg-night hover:text-white">Get the prompt</a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <Reveal className="wrap grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-4">
          {[['Who pays', p.buyer], ['Why it pays well', p.why], ['What you hand over', p.deliverable], ['Where the leverage is', p.leverage]].map(([t, d], i) => (
            <div key={t} style={order(i)} className="rule pt-6">
              <dt className="text-2xl font-semibold text-ink">{t}</dt>
              <dd className="mt-3 text-lg leading-8">{d}</dd>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="pb-20 lg:pb-32">
        <div className="wrap">
          <h2 className={cn(h2, 'max-w-[12em]')}>{ads ? 'What twenty ads look like' : 'What a month looks like'}</h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-soft">
            {ads
              ? 'Five reasons to buy one pen, four ads for each. The brand is made up, to show the work.'
              : 'Four good lines from one conversation, a week of posts from each. The founder is made up, to show the work.'}
          </p>
          <div className="example mt-10 lg:mt-14">{ads ? <AdTiles /> : <PostTiles />}</div>
        </div>
      </section>

      <section className="pb-20 lg:pb-32">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <h2 className={cn(h2, 'lg:sticky lg:top-28 lg:self-start')}>The steps</h2>
          <Reveal as="ol" className="space-y-1">
            {p.steps.map((s, i) => (
              <li key={s} style={order(i)} className="rule grid grid-cols-[3.25rem_1fr] items-baseline pb-8 pt-7 sm:grid-cols-[6.5rem_1fr]">
                <span className={cn(telgraf.className, 'text-[40px] leading-none tracking-[-0.05em] text-ink sm:text-[68px]')}>{i + 1}</span>
                <span className="text-xl leading-8 sm:text-2xl sm:leading-9">{s}</span>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="prompt" className="scroll-mt-24 pb-20 lg:pb-32">
        <div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <CopyPrompt text={p.prompt} />
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-2xl font-semibold">What stays your job</h2>
            <ul className="mt-5 list-disc space-y-3 pl-5 text-lg leading-8 marker:text-ink">
              {p.yours.map((y) => <li key={y}>{y}</li>)}
            </ul>
            <p className="mt-7 leading-7 text-soft">
              This is a way to start, not a promise of income. Check your AI plan’s terms on commercial use before you sell the work.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-24 lg:pb-36">
        <div className="wrap">
          <h2 className={h2}>After the first one</h2>
          <Reveal as="ol" className="mt-12 grid gap-x-10 gap-y-12 lg:grid-cols-3">
            {[['Sell it again', again, 'Paid for each job, in fewer hours'], ['Sell it every month', monthly, 'Paid every month'], ['Sell the kit', kit, 'Paid by each customer']].map(([title, text, paid], i) => (
              <li key={title} style={order(i)} className="rule flex flex-col pt-6">
                <h3 className="text-2xl font-semibold text-ink">{title}</h3>
                <p className="mb-5 mt-3 text-lg leading-8">{text}</p>
                <p className="mt-auto text-soft">{paid}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="offer" className="on-ink overflow-x-clip pb-24 pt-28 lg:pb-36 lg:pt-36">
        <div className="wrap">
          <h2 className="text-2xl font-semibold">Write your first message</h2>
          <div className="mt-5"><OfferBuilder job={p.slug} /></div>
        </div>
      </section>

      <Link href={`/playbooks/${next.slug}`} className={cn('group block focus-visible:-outline-offset-8', ads ? 'world-posts' : 'world-office')}>
        <span className="wrap flex items-center justify-between gap-8 py-16 lg:py-28">
          <span>
            <span className="text-xl font-medium">The other job</span>
            <span className={cn(telgraf.className, 'mt-3 block max-w-[12em] text-[clamp(34px,6.4vw,96px)] leading-[0.96] tracking-[-0.05em]')}>{next.title}</span>
          </span>
          <ArrowRight aria-hidden className="h-10 w-10 shrink-0 transition-transform duration-500 group-hover:translate-x-3 sm:h-20 sm:w-20" />
        </span>
      </Link>
    </main>
  )
}
