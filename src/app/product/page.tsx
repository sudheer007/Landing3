'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/reveal'
import { CountUp } from '@/components/count-up'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { telgraf } from '@/app/fonts/fonts'
import { APP_SIGNUP_URL, PRICES } from '@/lib/site'
import { cn } from '@/lib/utils'
import {
  ArrowUpRight, BarChart3, CalendarDays, Eye, Filter,
  Scale, Upload, Users,
} from 'lucide-react'

/*
 * Compliance: Graycommit is not registered with SEBI. This page describes
 * data and research tools only. No signals, scores shown as rankings,
 * target prices, stop-losses, arrows, "live" prices or return claims.
 * The app illustrations below are schematic (grey bars, not numbers) until
 * real screenshots of the research-tool build replace them.
 */

/* ─── DATA ─────────────────────────────────────── */

// Values without commas: CountUp animates only the leading digits.
const stats = [
  ['1000+', 'Indian and US stocks'],
  ['10',    'Ready-made screens'],
  ['60+',   'Screener metrics'],
]

const features = [
  { icon: Filter,       title: 'Screener',                  desc: '10 ready-made screens named by what they filter. With Pro, set your own value on any filter.' },
  { icon: Users,        title: 'Ownership data',            desc: 'With Pro: institutional and insider holdings and the largest institutional holder, on the stock analyzer.' },
  { icon: Scale,        title: 'Fundamentals vs sector',    desc: 'P/E, P/B, PEG, ROE, margins and debt, with the sector average P/E and P/B and a table of sector peers.' },
  { icon: BarChart3,    title: 'Technical indicators',      desc: 'RSI, MACD, 50- and 200-day moving averages and volume surge, on every stock and as screener filters.' },
  { icon: Upload,       title: 'Portfolio import',          desc: 'With Pro, bring in your holdings from a CSV, a PDF statement or a screenshot, and track profit and loss.' },
  { icon: CalendarDays, title: 'Calendars and calculators', desc: 'Earnings and dividend dates, plus SIP, ETF, bond and FD calculators.' },
]

/*
 * Portfolio Watch is what Pro sells. Every claim below matches the shipped app
 * (ScanG-Prod backend-v2/portfolio_watch.py and watch_service.py): one run a
 * day after each market closes (India 4:45 pm IST), up to 200 stocks, alerts
 * shown in the app only (no push, no email), each with its source and date.
 * Never call it "real-time" and never suggest what to do about an alert.
 */
const portfolioWatch = {
  title: 'Portfolio Watch',
  desc: 'Add the stocks you own or track, up to 200. Once a day, after the market closes, the app lists what changed on them: price moves of 5% or more, results, dividends, splits and bonuses, shareholding changes and insider filings. Each alert shows its source and date, and none tells you what to do.',
}

/*
 * Rows for the schematic Portfolio Watch screen. The source labels are the
 * app's own (portfolio_watch.py). Symbols and dates stay grey bars, so the
 * illustration never shows a real stock or a made-up event.
 */
const watchRows = [
  { what: 'Price moved 5% or more',        source: 'Exchange closing price' },
  { what: 'Results due within a week',     source: 'Results calendar' },
  { what: 'Dividend announced',            source: 'Corporate action announcement' },
  { what: 'Institutional holding changed', source: 'Shareholding data' },
  { what: 'Insider trading filing',        source: 'Insider trading filing' },
]

const showcaseTabs = ['Portfolio Watch', 'Screener', 'Stock page', 'Ownership', 'Portfolio']

/* ─── SCHEMATIC UI PIECES ──────────────────────── */

/** A grey placeholder bar standing in for a value in the illustrations. */
function Bar({ w = 'w-10', className }: { w?: string; className?: string }) {
  return <span aria-hidden className={cn('inline-block h-2 rounded-full bg-white/[0.08] align-middle', w, className)} />
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-zinc-300">
      {children}
    </span>
  )
}

function WindowFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#090b0f] overflow-hidden">
      <div className="border-b border-white/[0.06] bg-[#0c0e13] px-5 py-3 flex items-center justify-between">
        <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase">{title}</span>
        <span className="font-mono text-[10px] text-zinc-600">Illustration</span>
      </div>
      {children}
    </div>
  )
}

function ResultRows({ cols, rows = 5 }: { cols: string[]; rows?: number }) {
  return (
    <div className="divide-y divide-white/[0.04]">
      <div className="grid gap-3 px-5 py-2.5" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
        {cols.map((c) => (
          <span key={c} className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">{c}</span>
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid gap-3 px-5 py-3" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
          {cols.map((c, i) => (
            <Bar key={c} w={i === 0 ? 'w-14' : r % 2 ? 'w-8' : 'w-10'} className={i === 0 ? 'bg-white/[0.14]' : undefined} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Schematic Portfolio Watch alert list: what changed, and where it came from. */
function WatchAlerts() {
  return (
    <ul className="divide-y divide-white/[0.04]">
      {watchRows.map(({ what, source }, i) => (
        <li key={what} className="flex items-start gap-3 px-4 py-3">
          <span className="w-12 shrink-0 pt-1.5"><Bar w={i % 2 ? 'w-10' : 'w-12'} className="block bg-white/[0.14]" /></span>
          <div className="min-w-0">
            <div className="text-[13px] font-medium leading-5 text-zinc-200">{what}</div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10px] leading-4 text-zinc-500">
              <span>Source: {source}</span>
              <span aria-hidden>·</span>
              <Bar w="w-8" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

/* ─── HERO ILLUSTRATION ────────────────────────── */

function AppMockup() {
  return (
    <div className="group relative w-full [perspective:1800px] animate-float-slow">
      <div className="absolute -inset-12 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      <div className="relative rounded-2xl border border-white/[0.1] bg-[#090b0f] shadow-[0_40px_120px_rgba(0,0,0,0.9)] overflow-hidden transition-transform duration-700 ease-out group-hover:[transform:rotateX(2deg)_rotateY(-5deg)_scale(1.015)]">
        {/* Window chrome */}
        <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#0c0e13] px-4 h-9">
          <div className="flex gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span className="font-mono text-[10px] text-zinc-500 tracking-widest">GRAYCOMMIT GO · PORTFOLIO WATCH</span>
          <span className="font-mono text-[10px] text-zinc-600">Illustration</span>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-zinc-500">What changed on your stocks today</div>
            <Chip>After the market close</Chip>
          </div>

          {/* Published facts with their source; no direction, no call */}
          <div className="rounded-lg border border-white/[0.06]">
            <WatchAlerts />
          </div>

          <SebiDisclaimer className="text-[10px] leading-4 text-zinc-500" />
        </div>
      </div>
    </div>
  )
}

/* ─── SHOWCASE SCREENS (schematic) ─────────────── */

function ShowcaseWatch() {
  return (
    <WindowFrame title="Portfolio Watch · Pro">
      <WatchAlerts />
      <div className="border-t border-white/[0.06] px-5 py-4 space-y-2">
        <p className="text-xs text-zinc-500">Once a day, after the market closes, on the stocks in your portfolio and watchlist. Alerts appear in the app.</p>
        <SebiDisclaimer />
      </div>
    </WindowFrame>
  )
}

function ShowcaseScreener() {
  return (
    <WindowFrame title="Screener">
      <div className="p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {['ROE ≥ 18%, debt/equity ≤ 80', 'P/E ≤ 15, P/B ≤ 2.5', 'RSI ≤ 35', 'Dividend yield ≥ 3%', 'Within 3% of 52-week high'].map((s, i) => (
            <span key={s} className={cn('rounded-full border px-3 py-1 text-xs', i === 0 ? 'border-emerald-300/40 text-emerald-200' : 'border-white/[0.08] text-zinc-400')}>{s}</span>
          ))}
        </div>
        <p className="text-xs text-zinc-500">Every ready-made screen is named by its filters. With Pro, change any value and run your own.</p>
      </div>
      <ResultRows cols={['Symbol', 'Price', 'ROE', 'Debt/Eq', 'P/E', 'Sector']} />
    </WindowFrame>
  )
}

function ShowcaseStock() {
  const sections: [string, string[]][] = [
    ['Fundamentals', ['P/E', 'P/B', 'PEG', 'ROE', 'Net margin', 'Debt/Eq']],
    ['Sector', ['Sector avg P/E', 'Sector avg P/B', 'Peers']],
    ['Technicals', ['RSI (14)', 'MACD', 'SMA 50', 'SMA 200']],
    ['Factor scores', ['Momentum', 'Value', 'Quality', 'Growth', 'Technical']],
  ]
  return (
    <WindowFrame title="Stock page">
      <div className="p-5 grid gap-4 sm:grid-cols-2">
        {sections.map(([title, items]) => (
          <div key={title} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="mb-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500">{title}</div>
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it} className="flex items-center justify-between gap-3">
                  <span className="text-xs text-zinc-400">{it}</span>
                  <Bar />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="px-5 pb-5 space-y-2">
        <p className="text-xs text-zinc-500">Factor scores describe a stock on a 0-100 scale. They are data to sort and filter, not a rating or a call.</p>
        <SebiDisclaimer />
      </div>
    </WindowFrame>
  )
}

function ShowcaseOwnership() {
  return (
    <WindowFrame title="Ownership">
      <div className="p-5 grid gap-4 sm:grid-cols-3">
        {['Held by institutions', 'Held by insiders', 'Largest institutional holder'].map((l) => (
          <div key={l} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="text-xs text-zinc-500 mb-2">{l}</div>
            <Bar w="w-20" className="h-3 bg-white/[0.12]" />
          </div>
        ))}
      </div>
      <p className="px-5 pb-5 text-xs text-zinc-500">Shareholding data for the stock you are researching, alongside its fundamentals and technicals.</p>
    </WindowFrame>
  )
}

function ShowcasePortfolio() {
  return (
    <WindowFrame title="Portfolio">
      <div className="p-5 flex flex-wrap gap-2">
        <Chip>Import CSV</Chip>
        <Chip>Import PDF statement</Chip>
        <Chip>Import screenshot</Chip>
      </div>
      <ResultRows cols={['Holding', 'Qty', 'Avg price', 'Price', 'P&L']} rows={4} />
      <p className="px-5 py-4 text-xs text-zinc-500">Your holdings, priced and totalled. Shown here with placeholder values.</p>
    </WindowFrame>
  )
}

const showcaseComponents = [ShowcaseWatch, ShowcaseScreener, ShowcaseStock, ShowcaseOwnership, ShowcasePortfolio]

/* ─── PAGE ─────────────────────────────────────── */

export default function HomePage() {
  const [activeTab, setActiveTab] = useState(0)
  const ActiveScreen = showcaseComponents[activeTab]
  const spotlightRef = useRef<HTMLDivElement>(null)

  return (
    <main className="min-h-screen bg-[#030507] text-white selection:bg-emerald-400/20">

      {/* ── HERO ───────────────────────────────── */}
      <section
        className="group/hero relative overflow-hidden pt-24 pb-24 sm:pt-40 sm:pb-32"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          spotlightRef.current?.style.setProperty('--mx', `${e.clientX - rect.left}px`)
          spotlightRef.current?.style.setProperty('--my', `${e.clientY - rect.top}px`)
        }}
      >
        {/* Background grid */}
        <div className="pointer-events-none absolute inset-0"
          style={{backgroundImage:'linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)',backgroundSize:'64px 64px'}} />
        {/* Radial glow */}
        <div className="pointer-events-none absolute inset-0"
          style={{background:'radial-gradient(ellipse 80% 50% at 50% -10%,rgba(16,185,129,0.12),transparent)'}} />
        {/* Cursor-follow spotlight */}
        <div
          ref={spotlightRef}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/hero:opacity-100"
          style={{background:'radial-gradient(600px circle at var(--mx,50%) var(--my,50%),rgba(16,185,129,0.10),transparent 40%)'}}
        />

        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-12 items-center">

            {/* Left */}
            <div>
              {/* Badge */}
              <Reveal>
                <div className="mb-8 hidden items-center gap-2 rounded-full sm:inline-flex border border-white/[0.1] bg-white/[0.04] px-4 py-2 backdrop-blur-sm">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-mono text-xs tracking-widest text-zinc-300 uppercase">Graycommit Go · stock research for Indian investors</span>
                </div>
              </Reveal>

              {/* Headline */}
              <Reveal delay={80}>
                <h1 className={cn(telgraf.className, 'text-[clamp(38px,5.4vw,72px)] font-black leading-[0.95] tracking-[-0.04em] text-white mb-6')}>
                  Data, not tips.<br />
                  <span className="text-emerald-400">For the stocks you own.</span>
                </h1>
              </Reveal>

              {/* Subheadline: echoes the reels' "data, not tips" (GRA-85). Free/Pro split matches plan_features.py. */}
              <Reveal delay={160}>
                <p className="max-w-lg text-base leading-7 text-zinc-400 mb-8 sm:text-lg sm:leading-8 sm:mb-10">
                  Screens, stock reports and a watchlist, free. Pro adds Portfolio Watch: what changed on your stocks after each market close, with its source and date.
                </p>
              </Reveal>

              {/* CTAs */}
              <Reveal delay={240}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                  <Button asChild size="lg" className="group/btn rounded-full px-6 h-12 text-sm font-medium bg-emerald-400 text-black shadow-[0_0_25px_rgba(52,211,153,0.2)] transition hover:scale-[1.03] hover:bg-emerald-300 hover:shadow-[0_0_40px_rgba(52,211,153,0.35)]">
                    <Link href={APP_SIGNUP_URL} target="_blank" rel="noopener noreferrer">
                      Start free
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    </Link>
                  </Button>
                  <Link href="/pricing"
                    className="inline-flex h-10 items-center justify-center text-sm font-medium text-zinc-400 underline-offset-4 transition hover:text-white hover:underline sm:h-12 sm:px-4">
                    Pro is {PRICES.monthly} a month
                  </Link>
                </div>
                {/* Proof: 10 = PRESETS in frontend-v2/src/screener/presets.ts; 60+ = 63 metrics with available: true in catalog.ts */}
                <p className="mb-3 text-sm text-zinc-300">Free plan, no card needed<span className="lg:hidden"> · 10 ready-made screens · 60+ screener metrics</span></p>
                <SebiDisclaimer className="max-w-lg mb-10" />
              </Reveal>

              {/* Stats */}
              <Reveal delay={320}>
                <div className="flex gap-8 border-t border-white/[0.06] pt-8">
                  {stats.map(([v,l]) => (
                    <div key={l}>
                      <div className="font-mono text-xl font-bold text-white"><CountUp value={v} /></div>
                      <div className="text-xs text-zinc-500 mt-0.5">{l}</div>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* Right — schematic app illustration */}
            <div className="hidden lg:block">
              <AppMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────── */}
      <section id="features" className="border-t border-white/[0.06] py-28 scroll-mt-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Reveal className="mb-16">
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase mb-4">What&apos;s inside</p>
            <h2 className={cn(telgraf.className, 'text-[clamp(32px,4vw,52px)] font-black tracking-[-0.03em] text-white max-w-2xl leading-tight')}>
              Everything you need to research a stock. No tips attached.
            </h2>
          </Reveal>
          <div className="grid gap-px grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border border-white/[0.06] rounded-2xl overflow-hidden">
            {/* Portfolio Watch leads: it is the reason to pay for Pro. */}
            <Reveal className="sm:col-span-2 lg:col-span-3">
              <div className="group h-full p-8 sm:p-10 border-b border-white/[0.06] bg-gradient-to-br from-emerald-400/[0.06] via-[#030507] to-[#030507] transition hover:bg-white/[0.025]">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-300/30 bg-emerald-300/[0.06]">
                    <Eye className="h-4 w-4 text-emerald-300" />
                  </div>
                  <span className="rounded-full border border-emerald-300/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-emerald-200">Pro</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{portfolioWatch.title}</h3>
                <p className="max-w-3xl text-sm leading-6 text-zinc-400 sm:text-base sm:leading-7">{portfolioWatch.desc}</p>
              </div>
            </Reveal>
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 70}>
                <div
                  className={cn('group h-full p-8 bg-[#030507] transition hover:-translate-y-0.5 hover:bg-white/[0.025]', i < 3 ? 'border-b border-white/[0.06] lg:border-b' : '')}>
                  <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] transition group-hover:border-emerald-300/30 group-hover:bg-emerald-300/[0.05]">
                    <f.icon className="h-4 w-4 text-zinc-500 transition group-hover:text-emerald-300" />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm leading-6 text-zinc-400">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCT SHOWCASE ───────────────────── */}
      <section id="showcase" className="overflow-hidden border-t border-white/[0.06] py-28 scroll-mt-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Reveal className="mb-12">
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase mb-4">The app</p>
            <h2 className={cn(telgraf.className, 'text-[clamp(32px,4vw,52px)] font-black tracking-[-0.03em] text-white max-w-2xl leading-tight')}>
              One screen per question you ask about a stock.
            </h2>
            <p className="mt-4 max-w-xl text-zinc-400 leading-7">
              What changed on my stocks today? What matches my rules? Who owns it? Is it cheap for its sector? What do I already own? Each has its own screen. Nothing is buried in settings.
            </p>
          </Reveal>

          {/* Tab selector */}
          <Reveal delay={100} className="mb-6 flex flex-wrap gap-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-1 w-fit">
            <div role="tablist" aria-label="App screens" className="flex flex-wrap gap-1">
              {showcaseTabs.map((tab, i) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === i}
                  onClick={() => setActiveTab(i)}
                  className={cn('rounded-lg px-4 py-2 text-sm font-medium transition', activeTab === i ? 'bg-white/[0.08] text-white' : 'text-zinc-500 hover:text-zinc-300')}
                >
                  {tab}
                </button>
              ))}
            </div>
          </Reveal>

          {/* Active screen */}
          <div className="relative">
            <div className="absolute -inset-8 rounded-3xl bg-emerald-500/[0.04] blur-2xl pointer-events-none" />
            <div key={activeTab} role="tabpanel" className="relative animate-scale-in">
              <ActiveScreen />
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW WE WORK ────────────────────────── */}
      <section className="border-t border-white/[0.06] py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <Reveal>
              <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase mb-6">How we work</p>
              <h2 className={cn(telgraf.className, 'text-[clamp(32px,4vw,52px)] font-black tracking-[-0.03em] text-white leading-tight mb-6')}>
                Data, not tips.
              </h2>
              <p className="text-lg leading-8 text-zinc-400 mb-4">
                Graycommit Go is built for investors who make their own decisions. We give you the numbers and the tools. We don&apos;t tell you what to trade.
              </p>
              <p className="text-lg leading-8 text-zinc-400">
                Graycommit is a company registered in India. We are not registered with SEBI as an investment adviser or research analyst, so we never give recommendations, and we say so on every page.
              </p>
            </Reveal>
            <div className="grid grid-cols-2 gap-4">
              {[
                { v: 'Your filters',    l: 'Every screen is a set of rules you can see and change. Nothing is hidden behind a score.' },
                { v: 'India and US',    l: 'About 543 Indian stocks and the S&P 500, in one app.' },
                { v: 'Web and Android', l: 'One account in the web app and on Google Play.' },
                { v: 'Cancel any time', l: 'Cancel in the app. Pro stays on until the end of the period you paid for.' },
              ].map(({ v, l }, i) => (
                <Reveal key={v} delay={i * 80}>
                  <div className="h-full rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 transition hover:-translate-y-0.5 hover:border-emerald-300/20 hover:bg-white/[0.03]">
                    <div className="font-mono text-xs text-emerald-400 mb-2">{v}</div>
                    <p className="text-sm text-zinc-400 leading-6">{l}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ──────────────────────────── */}
      <section className="border-t border-white/[0.06] py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="relative rounded-3xl border border-white/[0.08] bg-white/[0.02] overflow-hidden px-8 py-20 text-center">
            {/* Shimmering top accent */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-emerald-400/0 via-emerald-400/70 to-cyan-400/0 bg-[length:200%_100%] animate-gradient-shift" />
            {/* Background glow */}
            <div className="pointer-events-none absolute inset-0"
              style={{background:'radial-gradient(ellipse 60% 60% at 50% 100%,rgba(16,185,129,0.1),transparent)'}} />
            <div className="pointer-events-none absolute inset-0"
              style={{background:'radial-gradient(ellipse 40% 40% at 50% 0%,rgba(6,182,212,0.06),transparent)'}} />

            <Reveal className="relative">
              <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase mb-6">Free to start</p>
              <h2 className={cn(telgraf.className, 'text-[clamp(36px,5vw,72px)] font-black tracking-[-0.04em] text-white leading-[0.95] mb-5')}>
                Your rules. Your research. Your decision.
              </h2>
              <p className="mx-auto max-w-lg text-lg leading-8 text-zinc-400 mb-10">
                Start free. When you want Portfolio Watch on your stocks, Pro is {PRICES.monthly} a month or {PRICES.yearly} a year.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button asChild size="lg" className="group/btn rounded-full px-8 h-12 text-sm font-medium bg-emerald-400 text-black shadow-[0_0_25px_rgba(52,211,153,0.2)] transition hover:scale-[1.03] hover:bg-emerald-300 hover:shadow-[0_0_40px_rgba(52,211,153,0.35)]">
                  <Link href={APP_SIGNUP_URL} target="_blank" rel="noopener noreferrer">
                    Start free
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                  </Link>
                </Button>
                <Link href="/pricing" className="text-sm text-zinc-400 hover:text-zinc-200 transition underline-offset-4 hover:underline">
                  See pricing
                </Link>
              </div>
              <p className="mt-6 text-xs text-zinc-500">No card needed for the free plan.</p>
              <SebiDisclaimer className="mx-auto mt-3 max-w-xl" />
            </Reveal>
          </div>
        </div>
      </section>

    </main>
  )
}
