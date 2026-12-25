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

const showcaseTabs = [
  { name: 'Portfolio Watch', question: 'What changed on the stocks I follow?' },
  { name: 'Screener',        question: 'Which companies pass my own rules?' },
  { name: 'Stock page',      question: 'What is on record for this company?' },
  { name: 'Ownership',       question: 'Who holds it?' },
  { name: 'Portfolio',       question: 'What do I hold?' },
]

/* ─── SCHEMATIC UI PIECES ──────────────────────── */

/** A grey placeholder bar standing in for a value in the illustrations. */
function Bar({ w = 'w-10', className }: { w?: string; className?: string }) {
  return <span aria-hidden className={cn('inline-block h-2 rounded-full bg-sky/20 align-middle', w, className)} />
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-line bg-panel px-3 py-1.5 text-[13px] text-fg">
      {children}
    </span>
  )
}

export function WindowFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[28px] bg-void shadow-[0_40px_90px_-30px_rgba(5,7,26,0.9)]">
      <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-7">
        <span className="text-[15px] font-semibold text-fg">{title}</span>
        <span className="text-[13px] text-soft">Illustration</span>
      </div>
      {children}
    </div>
  )
}

function ResultRows({ cols, rows = 5 }: { cols: string[]; rows?: number }) {
  return (
    <div className="divide-y divide-line">
      <div className="grid gap-3 px-5 py-2.5" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
        {cols.map((c) => (
          <span key={c} className="text-[13px] text-soft">{c}</span>
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid gap-3 px-5 py-3" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
          {cols.map((c, i) => (
            <Bar key={c} w={i === 0 ? 'w-14' : r % 2 ? 'w-8' : 'w-10'} className={i === 0 ? 'bg-sky/40' : undefined} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Schematic Portfolio Watch alert list: what changed, and where it came from. */
export function WatchAlerts() {
  return (
    <ul className="divide-y divide-line">
      {watchRows.map(({ what, source }, i) => (
        <li key={what} className="flex items-start gap-3 px-4 py-3">
          <span className="w-12 shrink-0 pt-1.5"><Bar w={i % 2 ? 'w-10' : 'w-12'} className="block bg-sky/40" /></span>
          <div className="min-w-0">
            <div className="text-[15px] font-medium leading-6 text-fg">{what}</div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px] leading-5 text-soft">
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
      <div className="border-t border-line px-5 py-4 space-y-2">
        <p className="text-[13px] leading-5 text-soft">Once a day, after the market closes, on the stocks in your portfolio and watchlist. Alerts appear in the app.</p>
        <SebiDisclaimer className="text-soft" />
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
            <span key={s} className={cn('rounded-full border px-3 py-1 text-xs', i === 0 ? 'border-sky text-sky' : 'border-line text-soft')}>{s}</span>
          ))}
        </div>
        <p className="text-[13px] leading-5 text-soft">Every ready-made screen is named by its filters. With Pro, change any value and run your own.</p>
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
          <div key={title} className="rounded-2xl border border-line bg-panel p-4">
            <div className="mb-3 text-[15px] font-semibold text-sky">{title}</div>
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it} className="flex items-center justify-between gap-3">
                  <span className="text-[13px] leading-5 text-soft">{it}</span>
                  <Bar />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="px-5 pb-5 space-y-2">
        <p className="text-[13px] leading-5 text-soft">Factor scores describe a stock on a 0-100 scale. They are data to sort and filter, not a rating or a call.</p>
        <SebiDisclaimer className="text-soft" />
      </div>
    </WindowFrame>
  )
}

function ShowcaseOwnership() {
  return (
    <WindowFrame title="Ownership">
      <div className="p-5 grid gap-4 sm:grid-cols-3">
        {['Held by institutions', 'Held by insiders', 'Largest institutional holder'].map((l) => (
          <div key={l} className="rounded-2xl border border-line bg-panel p-4">
            <div className="text-[13px] leading-5 text-soft mb-2">{l}</div>
            <Bar w="w-20" className="h-3 bg-sky/35" />
          </div>
        ))}
      </div>
      <p className="px-5 pb-5 text-[13px] leading-5 text-soft">Shareholding data for the stock you are researching, alongside its fundamentals and technicals.</p>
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
      <p className="px-5 py-4 text-[13px] leading-5 text-soft">Your holdings, priced and totalled. Shown here with placeholder values.</p>
    </WindowFrame>
  )
}

const showcaseComponents = [ShowcaseWatch, ShowcaseScreener, ShowcaseStock, ShowcaseOwnership, ShowcasePortfolio]

/** The five app screens behind tabs. Arrow keys move between tabs. */
export function GoShowcase() {
  const [active, setActive] = useState(0)
  const Screen = showcaseComponents[active]

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (active + step + showcaseTabs.length) % showcaseTabs.length
    setActive(next)
    document.getElementById(`go-tab-${next}`)?.focus()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
      <div role="tablist" aria-label="App screens" onKeyDown={onKeyDown} className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:self-start">
        {showcaseTabs.map(({ name, question }, i) => (
          <button
            key={name}
            id={`go-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls="go-screen"
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn(
              'min-h-11 rounded-full px-5 text-left text-[15px] font-medium transition-colors lg:rounded-[22px] lg:px-6 lg:py-4 lg:text-lg lg:font-semibold',
              active === i ? 'bg-fg text-ink' : 'bg-void/25 text-fg hover:bg-void/45'
            )}
          >
            {name}
            <span className="hidden text-base font-normal leading-7 lg:block">{question}</span>
          </button>
        ))}
      </div>
      <div id="go-screen" role="tabpanel" aria-labelledby={`go-tab-${active}`}>
        <p className="mb-4 text-lg lg:hidden">{showcaseTabs[active].question}</p>
        <div key={active} className="settle"><Screen /></div>
      </div>
    </div>
  )
}
