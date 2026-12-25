import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { GoRecord } from '@/components/go-record'
import { GoShowcase } from '@/components/go-showcase'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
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

const h2 = cn(telgraf.className, 'h2')

function StartFree() {
  return (
    <Link href={APP_SIGNUP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
      Start free
      <ArrowUpRight aria-hidden className="h-4 w-4" />
    </Link>
  )
}

export default function GraycommitGoPage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section>
        <div className="wrap grid items-center gap-14 pb-24 pt-32 lg:min-h-[100svh] lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-20 lg:pt-28">
          <div>
            <p className="text-2xl font-semibold">Graycommit Go</p>
            <h1 className={cn(telgraf.className, 'mt-4 text-[clamp(38px,5.4vw,80px)] leading-[0.95] tracking-[-0.05em] text-ink')}>
              <span className="sm:whitespace-nowrap">Institutional-grade</span> intelligence for markets
            </h1>
            <p className="mt-6 max-w-lg text-xl font-medium leading-8">{GO_TAGLINE}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <StartFree />
              <Link href="/pricing" className="btn btn-line">Pro is {PRICES.monthly} a month</Link>
            </div>
            <p className="mt-4 text-soft">Free plan, no card needed</p>
            <SebiDisclaimer className="mt-4 max-w-lg text-soft" />
          </div>
          <GoRecord heading="h2" />
        </div>
      </section>

      <section className="pb-24 lg:pb-36 lg:pt-12">
        <div className="wrap">
          <h2 className={cn(h2, 'max-w-[13em]')}>The price is one field. This is the rest of the record.</h2>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-soft sm:text-xl sm:leading-9">
            Metadata is everything known about a company around its share price: who owns it, what it filed, when it reports and how it compares with its sector. Go keeps it in one place so you can sort it, filter it and see what changed.
          </p>
          <Reveal className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([title, text], i) => (
              <div key={title} style={order(i)} className="rule pt-6">
                <dt className="text-xl font-semibold">{title}</dt>
                <dd className="mt-3 leading-7 text-soft">{text}</dd>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section id="screens" className="scroll-mt-16 bg-wash py-24 lg:py-32">
        <div className="wrap">
          <h2 className={h2}>One screen for each question you ask</h2>
          <div className="mt-12"><GoShowcase /></div>
        </div>
      </section>

      <section className="py-24 lg:py-36">
        <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <h2 className={h2}>Data, not tips</h2>
            <p className="mt-6 max-w-lg text-lg leading-8 text-soft sm:text-xl sm:leading-9">
              Go is for investors who make their own decisions. We give you the numbers and the tools. We don’t tell you what to trade.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <StartFree />
              <Link href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-line">Get the Android app</Link>
            </div>
            <SebiDisclaimer className="mt-5 max-w-lg text-soft" />
          </div>
          <Reveal>
            {FACTS.map(([t, d], i) => (
              <div key={t} style={order(i)} className="rule grid gap-x-8 gap-y-1 py-7 sm:grid-cols-[11rem_1fr]">
                <dt className="text-lg font-semibold">{t}</dt>
                <dd className="text-lg leading-8 text-soft">{d}</dd>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </main>
  )
}
