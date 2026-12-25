'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Copy } from 'lucide-react'
import { order } from '@/components/order'
import { telgraf } from '@/app/fonts/fonts'
import { CURRENCIES, EXAMPLE, firstMessage, money, sums, type Currency, type Figures } from '@/lib/offers'
import { PLAYBOOKS } from '@/lib/playbooks'
import { cn } from '@/lib/utils'

const FIELDS: { id: keyof Figures; label: string; money: boolean }[] = [
  { id: 'price', label: 'Your price for one job', money: true },
  { id: 'hours', label: 'Your hours for one job', money: false },
  { id: 'jobs',  label: 'Jobs a month', money: false },
  { id: 'plan',  label: 'Your AI plan, a month', money: true },
]

const asText = (f: Figures) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, String(v)])) as Record<keyof Figures, string>

/** Counts from the last amount to the new one. */
function Rolling({ amount, currency }: { amount: number; currency: Currency }) {
  const [shown, setShown] = useState(amount)
  const from = useRef(amount)
  useEffect(() => {
    const start = from.current
    if (start === amount) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    // Timed from the first frame, so the clock can't start behind and overshoot.
    let begun: number | null = null
    const step = (now: number) => {
      begun ??= now
      const t = still ? 1 : Math.min(1, (now - begun) / 450)
      from.current = start + (amount - start) * (1 - Math.pow(1 - t, 3))
      setShown(from.current)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [amount])
  return <>{money(shown, currency)}</>
}

/** Text with its [blanks] marked, so nobody sends one by mistake. */
function WithBlanks({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, i) =>
        part.startsWith('[') ? <mark key={i} className="rounded bg-peach/20 px-1 text-peach">{part}</mark> : part
      )}
    </>
  )
}

function Choices({ legend, name, options, value, onChange }: {
  legend: string
  name: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <fieldset>
      <legend className="text-xl font-semibold">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-11 cursor-pointer items-center rounded-full border border-ink/35 px-4 font-medium transition-colors hover:border-ink has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-dawn has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * Pick a job, a buyer and a price; get a first message to send and what it
 * takes to pay for the AI plan. With `job`, the job is already chosen (used on
 * the playbook pages). Everything stays in the browser.
 */
export function OfferBuilder({ job: fixed }: { job?: string }) {
  const id = useId()
  const [slug, setSlug] = useState(fixed ?? PLAYBOOKS[0].slug)
  const [buyerAt, setBuyerAt] = useState(0)
  const [currency, setCurrency] = useState<Currency>('USD')
  const [typed, setTyped] = useState({ USD: asText(EXAMPLE.USD), INR: asText(EXAMPLE.INR) })
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no')

  const job = PLAYBOOKS.find((p) => p.slug === slug) ?? PLAYBOOKS[0]
  const buyer = job.offer.buyers[buyerAt]
  const raw = typed[currency]
  const figures: Figures = { plan: Number(raw.plan), price: Number(raw.price), jobs: Number(raw.jobs), hours: Number(raw.hours) }
  const s = sums(figures)
  const price = s.price > 0 ? money(s.price, currency) : '[your price]'
  const message = firstMessage(job, buyer, price)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
    window.setTimeout(() => setCopied('no'), 2500)
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.12fr] lg:gap-14">
      <div className="space-y-9">
        {!fixed && (
          <Choices
            legend="What will you do?"
            name={`${id}-job`}
            value={slug}
            onChange={(v) => { setSlug(v); setBuyerAt(0) }}
            options={PLAYBOOKS.map((p) => ({ value: p.slug, label: p.short }))}
          />
        )}
        <Choices
          legend="Who is it for?"
          name={`${id}-buyer`}
          value={String(buyerAt)}
          onChange={(v) => setBuyerAt(Number(v))}
          options={job.offer.buyers.map((b, i) => ({ value: String(i), label: b.label }))}
        />
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-semibold">What will you charge?</h3>
            <label className="flex items-center gap-2 text-[15px]">
              <span className="sr-only">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="h-11 rounded-full border border-ink/35 bg-transparent px-4 font-medium text-ink"
                style={{ colorScheme: 'light' }}
              >
                {(Object.keys(CURRENCIES) as Currency[]).map((c) => (
                  <option key={c} value={c}>{CURRENCIES[c].sign} {CURRENCIES[c].name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {FIELDS.map((f) => (
              <label key={f.id} className="flex flex-col justify-end text-[15px]">
                {f.label}
                <span className="mt-1.5 flex h-12 items-center rounded-2xl border border-ink/35 bg-white/40 px-4 focus-within:border-ink focus-within:ring-2 focus-within:ring-ink">
                  {f.money && <span aria-hidden className="mr-1">{CURRENCIES[currency].sign}</span>}
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={raw[f.id]}
                    onChange={(e) => setTyped({ ...typed, [currency]: { ...raw, [f.id]: e.target.value } })}
                    className="w-full min-w-0 bg-transparent text-lg font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    style={{ outline: 'none' }}
                  />
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-[15px]">These are example figures. Put in your own.</p>
        </div>
        <div>
          <h3 className="text-xl font-semibold">Before you send it</h3>
          <p key={slug} className="settle mt-2 max-w-md text-lg leading-8">{job.offer.prep}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[28px] bg-void text-fg shadow-[0_40px_90px_-30px_rgba(60,10,40,0.7)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-8">
          <h3 className="text-xl font-semibold">Your first message</h3>
          <button type="button" onClick={copy} className="btn btn-warm min-h-11">
            {copied === 'yes' ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
            <span aria-live="polite">{copied === 'yes' ? 'Copied' : copied === 'failed' ? 'Select the text to copy' : <>Copy<span className="sr-only sm:not-sr-only"> message</span></>}</span>
          </button>
        </div>

        <div key={`${slug}-${buyerAt}`} className="space-y-4 px-5 py-6 text-[17px] leading-7 sm:px-8">
          {message.split('\n\n').map((line, i) => (
            <p key={i} className="settle" style={order(i)}><WithBlanks text={line} /></p>
          ))}
        </div>

        <div className="border-t border-line bg-deep px-5 py-6 sm:px-8">
          {/* An amount that doesn't fit beside its label moves to its own line, so digits stay together. */}
          <dl className="space-y-1.5 [&>div]:flex [&>div]:flex-wrap [&>div]:items-baseline [&>div]:gap-x-4 [&_dd]:ml-auto [&_dd]:min-w-0 [&_dd]:text-right [&_dd]:[overflow-wrap:anywhere]">
            <div>
              <dt className="text-soft">AI plan</dt>
              <dd className="font-mono text-sky">{money(-s.plan, currency)}</dd>
            </div>
            <div>
              <dt className="text-soft">{s.jobs === 1 ? '1 paid job' : `${s.jobs} paid jobs`}</dt>
              <dd className="font-mono text-peach">+{money(s.income, currency)}</dd>
            </div>
            <div className="pt-1.5">
              <dt className="text-lg font-semibold">Left over</dt>
              <dd className={cn(telgraf.className, 'text-[clamp(34px,5vw,54px)] leading-none tracking-[-0.03em] text-peach')}>
                <Rolling amount={s.left} currency={currency} />
              </dd>
            </div>
          </dl>
          <p aria-live="polite" className="mt-4 leading-7">
            {s.toCover === null
              ? 'Enter a price to see how many jobs pay for the plan.'
              : `${s.toCover === 1 ? '1 job pays' : `${s.toCover} jobs pay`} for the plan.`}
            {s.perHour !== null && ` That leaves ${money(s.perHour, currency)} for each hour you work.`}
          </p>
          <p className="mt-1 text-sm leading-6 text-soft">Arithmetic on the figures you typed, before tax. Not a forecast.</p>
        </div>

        {!fixed && (
          <Link href={`/playbooks/${job.slug}`} className="group flex items-center justify-between gap-4 border-t border-line px-5 py-5 font-semibold transition-colors hover:bg-panel sm:px-8">
            Read the full playbook: {job.short.toLowerCase()}
            <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-sky transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </div>
    </div>
  )
}
