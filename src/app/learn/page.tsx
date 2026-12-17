import type { Metadata } from 'next'
import Link from 'next/link'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { LEARN_ARTICLES } from '@/lib/learn'
import { SITE_URL } from '@/lib/site'

const TITLE = 'Learn: Indian Stock Filings in Plain Words | Graycommit'
const DESC =
  'Plain-language guides to the public filings Indian companies make on NSE and BSE: results, dividends, splits, bonuses, insider disclosures and shareholding patterns.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: `${SITE_URL}/learn` },
  openGraph: { type: 'website', siteName: 'Graycommit', locale: 'en_IN', title: TITLE, description: DESC, url: `${SITE_URL}/learn` },
  twitter: { title: TITLE, description: DESC },
}

export default function LearnIndexPage() {
  return (
    <main className="min-h-screen bg-[#05070b] text-white">
      <section className="relative overflow-hidden border-b border-white/10 pt-32 pb-14">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(16,185,129,0.12),transparent_30%),radial-gradient(circle_at_80%_15%,rgba(34,211,238,0.10),transparent_28%)]" />
        <div className="container relative mx-auto max-w-3xl px-4 lg:px-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-300">Learn</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">Indian stock filings, in plain words</h1>
          <p className="mt-6 text-lg leading-8 text-slate-300">
            Where companies publish what changed, how to read it, and how to keep up with the stocks you own.
          </p>
        </div>
      </section>

      <section className="container mx-auto max-w-3xl space-y-4 px-4 py-14 lg:px-8">
        {LEARN_ARTICLES.map((a) => (
          <Link
            key={a.slug}
            href={`/learn/${a.slug}`}
            className="block rounded-lg border border-white/10 bg-white/[0.03] p-6 transition hover:border-emerald-300/30"
          >
            <h2 className="text-xl font-semibold text-white">{a.h1}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{a.summary}</p>
          </Link>
        ))}
        <SebiDisclaimer className="pt-6 text-slate-400" />
      </section>
    </main>
  )
}
