'use client'

import { useState } from 'react'

const inr = (n: number) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`

const FIELDS = [
  { id: 'plan',  label: 'Your AI plan, per month', prefix: '₹', max: 1000000 },
  { id: 'price', label: 'Your price for one job',  prefix: '₹', max: 10000000 },
  { id: 'jobs',  label: 'Jobs a month',            prefix: '',  max: 1000 },
  { id: 'hours', label: 'Your hours per job',      prefix: '',  max: 1000 },
] as const

type Id = (typeof FIELDS)[number]['id']

/** Example figures only. The page says so next to the result. */
const EXAMPLE: Record<Id, string> = { plan: '2000', price: '3000', jobs: '2', hours: '4' }

/**
 * A small statement the visitor fills in: the subscription as a minus line and
 * their own paid work as a plus line. Arithmetic on their numbers, not a forecast.
 */
export function EarnLedger() {
  const [raw, setRaw] = useState(EXAMPLE)
  const n = (id: Id) => {
    const field = FIELDS.find((f) => f.id === id)!
    return Math.min(field.max, Math.max(0, Number(raw[id]) || 0))
  }
  const [plan, price, jobs, hours] = [n('plan'), n('price'), n('jobs'), n('hours')]
  const income = price * jobs
  const net = income - plan
  const totalHours = jobs * hours
  const toCover = price > 0 ? Math.ceil(plan / price) : null

  return (
    <div className="rounded-lg bg-white p-5 text-ink shadow-[0_24px_60px_rgba(4,20,60,0.35)] sm:p-7">
      <h2 className="text-lg font-semibold">What would cover your plan?</h2>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        {FIELDS.map((f) => (
          <label key={f.id} htmlFor={`ledger-${f.id}`} className="flex flex-col justify-end text-sm text-soft">
            {f.label}
            <span className="mt-1 flex h-11 items-center rounded-md border border-[#8a94a0] px-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand">
              {f.prefix && <span className="mr-1 text-soft">{f.prefix}</span>}
              <input
                id={`ledger-${f.id}`}
                type="number"
                inputMode="decimal"
                min={0}
                max={f.max}
                value={raw[f.id]}
                onChange={(e) => setRaw({ ...raw, [f.id]: e.target.value })}
                className="w-full min-w-0 bg-transparent font-mono text-base text-ink outline-none"
              />
            </span>
          </label>
        ))}
      </div>

      <dl className="mt-5 overflow-hidden rounded-md font-mono text-[15px]">
        <div className="flex justify-between gap-3 bg-[#fde9e7] px-3 py-2.5 text-[#8f1d13]">
          <dt>− AI plan</dt><dd>{inr(plan)}</dd>
        </div>
        <div className="flex justify-between gap-3 bg-[#dff3e4] px-3 py-2.5 text-[#0f5a2a]">
          <dt>+ Paid jobs</dt><dd>{inr(income)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3 border-t-2 border-ink px-3 pt-3">
          <dt>Left over</dt>
          <dd className="text-3xl font-semibold tracking-tight">{net < 0 ? '−' : ''}{inr(net)}</dd>
        </div>
      </dl>

      <p aria-live="polite" className="mt-3 px-3 text-[15px] leading-6">
        {toCover === null
          ? 'Enter a price to see how many jobs cover the plan.'
          : `${toCover} ${toCover === 1 ? 'job covers' : 'jobs cover'} the plan.`}
        {totalHours > 0 && net > 0 && ` That's ${inr(net / totalHours)} for each hour you work.`}
      </p>
      <p className="mt-3 border-t border-line px-3 pt-3 text-[13px] leading-5 text-soft">
        These are example figures, so put in your own. It&apos;s arithmetic before tax, not a forecast of what you&apos;ll earn.
      </p>
    </div>
  )
}
