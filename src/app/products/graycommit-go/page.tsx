import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { GoShowcase } from '@/components/go-showcase'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { telgraf } from '@/app/fonts/fonts'
import { APP_SIGNUP_URL, GO_PATH, GO_TAGLINE, PLAY_STORE_URL, PRICES, SITE_URL } from '@/lib/site'
import { cn } from '@/lib/utils'

/*
 * Compliance: Graycommit is not registered with SEBI. This page describes
 * data and research tools only. No signals, scores shown as rankings,
 * target prices, stop-losses, arrows, "live" prices or return claims.
 */

const TITLE = 'Graycommit Go: institutional-grade intelligence for markets'
const DESC = `${GO_TAGLINE} Filings, ownership, results, dividends and sector data, with sources. Data and tools, no tips.`
const URL = `${SITE_URL}${GO_PATH}`

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  keywords: ['stock screener India', 'NSE stock screener', 'institutional holding', 'stock research app', 'fundamental analysis', 'portfolio tracker India', 'Graycommit Go'],
  alternates: { canonical: URL },
  openGraph: { type: 'website', siteName: 'Graycommit', locale: 'en_IN', title: TITLE, description: DESC, url: URL },
  twitter: { title: TITLE, description: DESC },
}

const offer = (name: string, price: string, billingDuration?: string) => ({
  '@type': 'Offer',
  name,
  price,
  priceCurrency: 'INR',
  ...(billingDuration && {
    priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'INR', billingDuration },
    description: `Billed ${billingDuration === 'P1M' ? 'monthly' : 'yearly'} through Razorpay. Cancel any time.`,
  }),
})

const digits = (price: string) => price.replace(/\D/g, '')

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}/#product`,
  name: 'Graycommit Go',
  applicationCategory: 'FinanceApplication',
  applicationSubCategory: 'StockScreener',
  operatingSystem: 'Web, Android',
  url: URL,
  description: DESC,
  offers: [
    offer('Free', '0'),
    offer('Pro Monthly', digits(PRICES.monthly), 'P1M'),
    offer('Pro Yearly', digits(PRICES.yearly), 'P1Y'),
  ],
  creator: { '@id': `${SITE_URL}/#organization` },
}

/** The record kept around each company. Every row is data the shipped app has. */
const RECORD = [
  ['Price', 'Closing moves of 5% or more, 52-week range, moving averages'],
  ['Filings', 'Insider trading filings, dividends, splits and bonuses'],
  ['Ownership', 'Institutions, insiders, largest institutional holder'],
  ['Results', 'Dates due and results published'],
  ['Fundamentals', 'P/E, P/B, PEG, ROE, margins, debt'],
  ['Sector', 'Average P/E and P/B, table of peers'],
]

/*
 * Portfolio Watch is what Pro sells. Its claims match the shipped app
 * (ScanG-Prod backend-v2/portfolio_watch.py and watch_service.py): one run a
 * day after each market closes, up to 200 stocks, alerts shown in the app
 * only (no push, no email), each with its source and date. Never call it
 * "real-time" and never suggest what to do about an alert.
 */
const FEATURES = [
  ['Portfolio Watch', 'Pro. Add up to 200 stocks you own or track. Once a day, after the market closes, the app lists what changed on them, each with its source and date.'],
  ['Screener', '10 ready-made screens named by what they filter, and 60+ metrics. With Pro, set your own value on any filter.'],
  ['Ownership data', 'With Pro: institutional and insider holdings and the largest institutional holder.'],
  ['Technical indicators', 'RSI, MACD, 50- and 200-day moving averages and volume surge, on every stock and as screener filters.'],
  ['Portfolio import', 'With Pro, bring in your holdings from a CSV, a PDF statement or a screenshot, and track profit and loss.'],
  ['Calendars and calculators', 'Earnings and dividend dates, plus ETF, SIP, bond and FD calculators.'],
]

const FACTS = [
  ['Coverage', 'About 543 Indian stocks (the Nifty 500 and more) and the S&P 500.'],
  ['Web and Android', 'One account in the web app and on Google Play.'],
  ['Your filters', 'Every screen is a set of rules you can see. Nothing is hidden behind a score.'],
  ['Cancel any time', 'Cancel in the app. Pro stays on until the end of the period you paid for.'],
]

const h2 = cn(telgraf.className, 'max-w-3xl text-[clamp(30px,4vw,46px)] leading-[1.08] tracking-[-0.02em] text-balance')
const wrap = 'mx-auto max-w-7xl px-5 sm:px-6 lg:px-8'

function StartFree({ className }: { className?: string }) {
  return (
    <Link
      href={APP_SIGNUP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('inline-flex min-h-12 items-center gap-2 rounded-md px-6 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current', className)}
    >
      Start free
      <ArrowUpRight aria-hidden className="h-4 w-4" />
    </Link>
  )
}

export default function GraycommitGoPage() {
  return (
    <main className="bg-white text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="bg-night pb-16 pt-28 text-white lg:pb-24 lg:pt-36">
        <div className={cn(wrap, 'grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16')}>
          <div>
            <p className="text-lg font-semibold">Graycommit Go</p>
            <h1 className={cn(telgraf.className, 'mt-3 text-[clamp(32px,4.2vw,56px)] leading-[1.04] tracking-[-0.035em] text-balance')}>
              <span className="sm:whitespace-nowrap">Institutional-grade</span> intelligence for markets
            </h1>
            <p className="mt-6 max-w-xl text-xl leading-8">{GO_TAGLINE}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <StartFree className="bg-white text-ink hover:bg-wash" />
              <Link href="/pricing" className="inline-flex min-h-11 items-center underline underline-offset-4">Pro is {PRICES.monthly} a month</Link>
            </div>
            <p className="mt-3 text-zinc-300">Free plan, no card needed</p>
            <SebiDisclaimer className="mt-4 max-w-lg text-zinc-400" />
          </div>

          <div className="rounded-lg bg-white p-5 text-ink sm:p-7">
            <h2 className="text-lg font-semibold">What Go keeps on a company</h2>
            <dl className="mt-4">
              {RECORD.map(([field, holds]) => (
                <div key={field} className="grid gap-x-4 border-t border-line py-3 sm:grid-cols-[8rem_1fr]">
                  <dt className="font-semibold text-brand">{field}</dt>
                  <dd className="leading-6 text-soft">{holds}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className={wrap}>
          <h2 className={h2}>The price is one field. This is the rest of the record.</h2>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-soft">
            Metadata is everything known about a company around its share price: who owns it, what it filed, when it reports and how it compares with its sector. Go keeps it in one place so you can sort it, filter it and see what changed.
          </p>
          <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([title, text]) => (
              <div key={title}>
                <dt className="text-xl font-semibold">{title}</dt>
                <dd className="mt-2 leading-7 text-soft">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="screens" className="scroll-mt-16 bg-brand py-20 text-white lg:py-28">
        <div className={wrap}>
          <h2 className={cn(h2, 'mb-10')}>One screen for each question you ask</h2>
          <GoShowcase />
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className={cn(wrap, 'grid gap-12 lg:grid-cols-2 lg:gap-16')}>
          <div>
            <h2 className={h2}>Data, not tips</h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-soft">
              Go is for investors who make their own decisions. We give you the numbers and the tools. We don&apos;t tell you what to trade.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <StartFree className="bg-brand text-white hover:bg-ink" />
              <Link href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">Get the Android app</Link>
            </div>
            <SebiDisclaimer className="mt-5 max-w-lg" />
          </div>
          <dl>
            {FACTS.map(([t, d]) => (
              <div key={t} className="grid gap-x-6 border-t border-line py-5 sm:grid-cols-[10rem_1fr]">
                <dt className="font-semibold">{t}</dt>
                <dd className="leading-7 text-soft">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  )
}
