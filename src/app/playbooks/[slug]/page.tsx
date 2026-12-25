import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CopyPrompt } from '@/components/copy-prompt'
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

export default async function PlaybookPage({ params }: Props) {
  const p = playbook((await params).slug)
  if (!p) notFound()
  const next = PLAYBOOKS[(PLAYBOOKS.indexOf(p) + 1) % PLAYBOOKS.length]

  return (
    <main className="bg-white text-ink">
      <section className="bg-brand pb-14 pt-28 text-white lg:pt-32">
        <div className="mx-auto max-w-5xl px-5 sm:px-6 lg:px-8">
          <Link href="/#playbooks" className="inline-flex min-h-11 items-center underline underline-offset-4">All playbooks</Link>
          <h1 className={cn(telgraf.className, 'mt-3 max-w-3xl text-[clamp(34px,5vw,56px)] leading-[1.04] tracking-[-0.03em] text-balance')}>{p.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8">{p.summary}</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-14 sm:px-6 lg:px-8">
        <dl className="grid gap-8 md:grid-cols-3">
          {[['Who pays', p.buyer], ['What you hand over', p.deliverable], ['Where the leverage is', p.leverage]].map(([t, d]) => (
            <div key={t}>
              <dt className="text-lg font-semibold">{t}</dt>
              <dd className="mt-2 leading-7 text-soft">{d}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-14 text-2xl font-semibold">The steps</h2>
        <ol className="mt-4 max-w-3xl list-decimal space-y-3 pl-6 text-lg leading-8 marker:font-semibold marker:text-brand">
          {p.steps.map((s) => <li key={s} className="pl-2">{s}</li>)}
        </ol>

        <div className="mt-14"><CopyPrompt text={p.prompt} /></div>

        <h2 className="mt-14 text-2xl font-semibold">What stays your job</h2>
        <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-6 text-lg leading-8 marker:text-brand">
          {p.yours.map((y) => <li key={y} className="pl-2">{y}</li>)}
        </ul>
        <p className="mt-6 max-w-3xl leading-7 text-soft">
          This is a way to start, not a promise of income. Check your AI plan&apos;s terms on commercial use before you sell the work.
        </p>

        <Link href={`/playbooks/${next.slug}`} className="mt-14 block rounded-lg bg-wash p-6 hover:text-brand">
          <span className="text-soft">Next playbook</span>
          <span className="mt-1 block text-xl font-semibold">{next.title}</span>
        </Link>
      </div>
    </main>
  )
}
