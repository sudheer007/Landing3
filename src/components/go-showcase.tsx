'use client'

import { useState } from 'react'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { cn } from '@/lib/utils'

/*
 * Schematic pictures of the Graycommit Go app. Compliance: grey bars, never
 * numbers or real symbols, until real screenshots replace them. No signals,
 * target prices, arrows or return claims.
 */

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
    <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-zinc-300">
      {children}
    </span>
  )
}

export function WindowFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#090b0f] overflow-hidden">
      <div className="border-b border-white/[0.06] bg-[#0c0e13] px-5 py-3 flex items-center justify-between">
        <span className="font-mono text-[11px] tracking-widest text-zinc-400 uppercase">{title}</span>
        <span className="font-mono text-[11px] text-zinc-400">Illustration</span>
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
          <span key={c} className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">{c}</span>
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
export function WatchAlerts() {
  return (
    <ul className="divide-y divide-white/[0.04]">
      {watchRows.map(({ what, source }, i) => (
        <li key={what} className="flex items-start gap-3 px-4 py-3">
          <span className="w-12 shrink-0 pt-1.5"><Bar w={i % 2 ? 'w-10' : 'w-12'} className="block bg-white/[0.14]" /></span>
          <div className="min-w-0">
            <div className="text-[13px] font-medium leading-5 text-zinc-200">{what}</div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[11px] leading-4 text-zinc-400">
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

/* ─── SHOWCASE SCREENS (schematic) ─────────────── */

function ShowcaseWatch() {
  return (
    <WindowFrame title="Portfolio Watch · Pro">
      <WatchAlerts />
      <div className="border-t border-white/[0.06] px-5 py-4 space-y-2">
        <p className="text-xs text-zinc-400">Once a day, after the market closes, on the stocks in your portfolio and watchlist. Alerts appear in the app.</p>
        <SebiDisclaimer className="text-zinc-400" />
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
            <span key={s} className={cn('rounded-full border px-3 py-1 text-xs', i === 0 ? 'border-sky-300/60 text-sky-200' : 'border-white/[0.08] text-zinc-400')}>{s}</span>
          ))}
        </div>
        <p className="text-xs text-zinc-400">Every ready-made screen is named by its filters. With Pro, change any value and run your own.</p>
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
            <div className="mb-3 font-mono text-[11px] uppercase tracking-widest text-zinc-400">{title}</div>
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
        <p className="text-xs text-zinc-400">Factor scores describe a stock on a 0-100 scale. They are data to sort and filter, not a rating or a call.</p>
        <SebiDisclaimer className="text-zinc-400" />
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
            <div className="text-xs text-zinc-400 mb-2">{l}</div>
            <Bar w="w-20" className="h-3 bg-white/[0.12]" />
          </div>
        ))}
      </div>
      <p className="px-5 pb-5 text-xs text-zinc-400">Shareholding data for the stock you are researching, alongside its fundamentals and technicals.</p>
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
      <p className="px-5 py-4 text-xs text-zinc-400">Your holdings, priced and totalled. Shown here with placeholder values.</p>
    </WindowFrame>
  )
}

const showcaseComponents = [ShowcaseWatch, ShowcaseScreener, ShowcaseStock, ShowcaseOwnership, ShowcasePortfolio]

/** The five app screens behind tabs. */
export function GoShowcase() {
  const [active, setActive] = useState(0)
  const Screen = showcaseComponents[active]
  return (
    <div>
      <div role="tablist" aria-label="App screens" className="mb-6 flex flex-wrap gap-2">
        {showcaseTabs.map((tab, i) => (
          <button
            key={tab}
            id={`go-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls="go-screen"
            onClick={() => setActive(i)}
            className={cn(
              'min-h-11 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
              active === i ? 'bg-white text-ink' : 'bg-white/10 text-white hover:bg-white/20'
            )}
          >
            {tab}
          </button>
        ))}
      </div>
      <div id="go-screen" role="tabpanel" aria-labelledby={`go-tab-${active}`}>
        <Screen />
      </div>
    </div>
  )
}
