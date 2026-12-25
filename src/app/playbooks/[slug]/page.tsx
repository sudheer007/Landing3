import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { CopyPrompt } from '@/components/copy-prompt'
import { LevelSteps } from '@/components/levels'
import { LightField } from '@/components/light-field'
import { OfferBuilder } from '@/components/offer-builder'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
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
  const next = PLAYBOOKS[(PLAYBOOKS.indexOf(p) + 1) % PLAYBOOKS.length]

  return (
    <main>
      <section className="relative overflow-hidden">
        <LightField shape={p.shape} />
        <div className="wrap relative flex min-h-[92svh] flex-col items-start justify-end pb-14 pt-24 lg:justify-center lg:pb-24">
          <Link href="/#playbooks" className="group inline-flex min-h-11 items-center gap-2 text-soft transition-colors hover:text-fg">
            <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            All six jobs
          </Link>
          <h1 className={cn(telgraf.className, 'mt-2 max-w-[36rem] text-[clamp(31px,4.9vw,68px)] leading-[1.02] tracking-[-0.03em] text-balance')}>{p.title}</h1>
          <p className="mt-5 max-w-[32rem] text-lg leading-8 text-soft sm:mt-6 sm:text-xl sm:leading-9">{p.summary}</p>
          <div className="mt-7 flex flex-wrap gap-2.5 sm:gap-3">
            <a href="#offer" className="btn btn-warm">Write the message</a>
            <a href="#prompt" className="btn btn-quiet">Get the prompt</a>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <Reveal as="dl" each className="wrap grid gap-10 md:grid-cols-2 xl:grid-cols-4">
          {[['Who pays', p.buyer], ['Why it pays well', p.why], ['What you hand over', p.deliverable], ['Where the leverage is', p.leverage]].map(([t, d], i) => (
            <div key={t} style={order(i * 1.6)} className="record-row pt-6">
              <dt className={cn('text-xl font-semibold', i < 2 && 'text-peach')}>{t}</dt>
              <dd className="mt-3 text-lg leading-8 text-soft">{d}</dd>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="py-16 lg:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <h2 className={cn(h2, 'lg:sticky lg:top-28 lg:self-start')}>The steps</h2>
          <ol>
            {p.steps.map((s, i) => (
              <li key={s}>
                <Reveal className="grid grid-cols-[2.75rem_1fr] items-baseline border-t border-line py-7 sm:grid-cols-[5.5rem_1fr] sm:py-9">
                  <span className={cn(telgraf.className, 'text-[32px] leading-none text-sky sm:text-[52px]')}>{i + 1}</span>
                  <span className="text-lg leading-8 sm:text-xl sm:leading-9">{s}</span>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="prompt" className="scroll-mt-24 py-16 lg:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <Reveal><CopyPrompt text={p.prompt} /></Reveal>
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <h2 className={cn(telgraf.className, 'text-[clamp(28px,3vw,40px)] leading-[1.05] tracking-[-0.02em]')}>What stays your job</h2>
            <ul className="mt-6 space-y-4 text-lg leading-8">
              {p.yours.map((y) => <li key={y} className="border-l-2 border-peach pl-5">{y}</li>)}
            </ul>
            <p className="mt-8 leading-7 text-soft">
              This is a way to start, not a promise of income. Check your AI plan’s terms on commercial use before you sell the work.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="wrap">
          <Reveal>
            <h2 className={h2}>Where it can go next</h2>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-soft sm:text-xl sm:leading-9">
              Sell one result first. Each level after that hands more of the work to the AI.
            </p>
          </Reveal>
          <div className="mt-10"><LevelSteps playbook={p} /></div>
        </div>
      </section>

      <section id="offer" className="scroll-mt-16 bg-gradient-to-b from-[#ff8a5e] via-peach to-dawn pb-28 pt-20 text-ink lg:pb-40 lg:pt-28">
        <div className="wrap">
          <h2 className={h2}>Write your first message</h2>
          <div className="mt-12"><OfferBuilder job={p.slug} /></div>
        </div>
      </section>

      <Link href={`/playbooks/${next.slug}`} className="group relative -mt-12 block rounded-t-[48px] bg-void">
        <span className="wrap flex items-center justify-between gap-8 py-16 lg:py-24">
          <span>
            <span className="text-lg text-soft">Next job</span>
            <span className={cn(telgraf.className, 'mt-3 block max-w-3xl text-[clamp(28px,4vw,54px)] leading-[1.04] tracking-[-0.03em] text-balance transition-colors group-hover:text-peach')}>{next.title}</span>
          </span>
          <ArrowRight aria-hidden className="h-9 w-9 shrink-0 text-peach transition-transform duration-500 group-hover:translate-x-3 sm:h-14 sm:w-14" />
        </span>
      </Link>
    </main>
  )
}
