import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { LEARN_ARTICLES } from '@/lib/learn'
import { SITE_URL } from '@/lib/site'
import { telgraf } from '@/app/fonts/fonts'
import { cn } from '@/lib/utils'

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
    <main className="wrap pb-24 pt-32 lg:pb-36 lg:pt-44">
      <p className="text-xl font-semibold text-sky">Learn</p>
      <h1 className={cn(telgraf.className, 'h2 mt-4')}>Indian stock filings, in plain words</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-soft sm:text-xl sm:leading-9">
        Where companies publish what changed, how to read it, and how to keep up with the stocks you own.
      </p>

      <Reveal as="ul" each className="mt-14 lg:mt-20">
        {LEARN_ARTICLES.map((a, i) => (
          <li key={a.slug} style={order(i * 1.4)} className="record-row">
            <Link href={`/learn/${a.slug}`} className="group flex items-center justify-between gap-8 py-8 lg:py-10">
              <span className="grid gap-x-16 gap-y-3 lg:grid-cols-[1fr_1fr] lg:items-baseline">
                <span className="text-2xl font-semibold leading-8 text-balance transition-colors group-hover:text-sky">{a.h1}</span>
                <span className="text-lg leading-8 text-soft">{a.summary}</span>
              </span>
              <ArrowRight aria-hidden className="h-6 w-6 shrink-0 text-sky transition-transform duration-500 group-hover:translate-x-2" />
            </Link>
          </li>
        ))}
      </Reveal>
      <SebiDisclaimer className="mt-8 max-w-3xl text-soft" />
    </main>
  )
}
