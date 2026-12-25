import { Reveal } from '@/components/reveal'
import { order } from '@/components/order'
import { cn } from '@/lib/utils'

/** The record Graycommit Go keeps around each company. Every row is data the shipped app has. */
const RECORD = [
  ['Price', 'Closing moves of 5% or more, 52-week range, moving averages'],
  ['Filings', 'Insider trading filings, dividends, splits and bonuses'],
  ['Ownership', 'Institutions, insiders, largest institutional holder'],
  ['Results', 'Dates due and results published'],
  ['Fundamentals', 'P/E, P/B, PEG, ROE, margins, debt'],
  ['Sector', 'Average P/E and P/B, table of peers'],
]

/** Loads row by row when it scrolls into view. */
export function GoRecord({ heading: Heading = 'h3', className }: { heading?: 'h2' | 'h3'; className?: string }) {
  return (
    <div className={cn('rounded-[28px] border border-line bg-void/70 p-6 sm:p-9', className)}>
      <Heading className="text-xl font-semibold">What Go keeps on a company</Heading>
      <Reveal as="dl" each className="mt-5">
        {RECORD.map(([field, holds], i) => (
          <div key={field} style={order(i * 1.6)} className="record-row grid gap-x-6 py-4 sm:grid-cols-[9rem_1fr]">
            <dt className="text-lg font-semibold text-sky">{field}</dt>
            <dd className="leading-7 text-soft">{holds}</dd>
          </div>
        ))}
      </Reveal>
    </div>
  )
}
