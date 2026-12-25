'use client'

import { useId, useState } from 'react'
import { Check, ChevronDown, Copy } from 'lucide-react'
import { Signature } from '@/components/signature'
import { order } from '@/components/order'
import { telgraf } from '@/app/fonts/fonts'
import { CURRENCIES, EXAMPLE, firstMessage, money, sums, type Currency, type Figures } from '@/lib/offers'
import { PLAYBOOKS } from '@/lib/playbooks'
import { cn } from '@/lib/utils'

const asText = (f: Figures) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, String(v)])) as Record<keyof Figures, string>

/** A blank in the sentence with a few answers: the real select lies over the chosen words. */
function Pick({ label, value, options, onChange }: {
  label: string
  value: string
  options: { value: string; label: string; short?: string }[]
  onChange: (value: string) => void
}) {
  const chosen = options.find((o) => o.value === value) ?? options[0]
  return (
    <span className="blank">
      <span aria-hidden>{chosen.short ?? chosen.label}<ChevronDown className="ml-[0.12em] inline h-[0.62em] w-[0.62em] align-[0.02em]" strokeWidth={3.2} /></span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </span>
  )
}

/** A blank for a number, as wide as what's in it. */
function Type({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <span className="blank">
      <input
        aria-label={label}
        type="number"
        inputMode="decimal"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: `${Math.min(12, Math.max(1, value.length)) + 0.35}ch` }}
      />
    </span>
  )
}

/** Text with its [blanks] marked, so nobody sends one by mistake. */
function WithBlanks({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, i) =>
        part.startsWith('[') ? <mark key={i} className="rounded bg-wash px-1 text-ink">{part}</mark> : part
      )}
    </>
  )
}

/**
 * An offer written by filling in the blanks of a sentence: what, for whom and
 * for how much. The pen signs the letter it turns into. With `job`, the first
 * blank is already filled (used on the playbook pages). Everything stays in
 * the browser.
 */
export function OfferBuilder({ job: fixed }: { job?: string }) {
  const id = useId()
  const [slug, setSlug] = useState(fixed ?? PLAYBOOKS[0].slug)
  const [buyerAt, setBuyerAt] = useState(0)
  const [currency, setCurrency] = useState<Currency>('USD')
  const [typed, setTyped] = useState({ USD: asText(EXAMPLE.USD), INR: asText(EXAMPLE.INR) })
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no')
  const [signed, setSigned] = useState(0)

  const job = PLAYBOOKS.find((p) => p.slug === slug) ?? PLAYBOOKS[0]
  const buyer = job.offer.buyers[buyerAt]
  const raw = typed[currency]
  const { sign } = CURRENCIES[currency]
  const set = (field: keyof Figures) => (value: string) => setTyped({ ...typed, [currency]: { ...raw, [field]: value } })
  const s = sums({ plan: Number(raw.plan), price: Number(raw.price), jobs: Number(raw.jobs), hours: Number(raw.hours) })
  const message = firstMessage(job, buyer, s.price > 0 ? money(s.price, currency) : '[your price]')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied('yes')
      setSigned((n) => n + 1)
    } catch {
      setCopied('failed')
    }
    window.setTimeout(() => setCopied('no'), 2500)
  }

  return (
    <div role="group" aria-labelledby={`${id}-offer`}>
      <p id={`${id}-offer`} className={cn(telgraf.className, 'max-w-[19em] text-[clamp(30px,4.7vw,66px)] leading-[1.28] tracking-[-0.04em]')}>
        I’ll make{' '}
        {fixed ? job.makes : (
          <Pick label="What you’ll make" value={slug} onChange={(v) => { setSlug(v); setBuyerAt(0) }} options={PLAYBOOKS.map((p) => ({ value: p.slug, label: p.makes }))} />
        )}{' '}
        for{' '}
        <Pick label="Who it’s for" value={String(buyerAt)} onChange={(v) => setBuyerAt(Number(v))} options={job.offer.buyers.map((b, i) => ({ value: String(i), label: b.label }))} />{' '}
        and charge{' '}
        <span className="whitespace-nowrap">
          <Pick label="Currency" value={currency} onChange={(v) => setCurrency(v as Currency)} options={(Object.keys(CURRENCIES) as Currency[]).map((c) => ({ value: c, label: `${CURRENCIES[c].sign} ${CURRENCIES[c].name}`, short: CURRENCIES[c].sign }))} />{' '}
          <Type label="Your price for one job" value={raw.price} onChange={set('price')} />.
        </span>
      </p>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-16 lg:grid-cols-[1.32fr_1fr] lg:gap-20">
        <div className="sheet relative px-5 pb-6 pt-5 sm:px-10 sm:pb-9 sm:pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-semibold">Your first message</h3>
            <button type="button" onClick={copy} className="btn btn-ink min-h-11 px-5">
              {copied === 'yes' ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
              <span aria-live="polite">{copied === 'yes' ? 'Copied' : copied === 'failed' ? 'Select the text to copy' : 'Copy message'}</span>
            </button>
          </div>
          <div key={`${slug}-${buyerAt}`} className="mt-7 space-y-4 text-lg leading-8 sm:text-xl sm:leading-9">
            {message.split('\n\n').map((line, i) => (
              <p key={i} className="settle" style={order(i)}><WithBlanks text={line} /></p>
            ))}
          </div>
          <Signature times={signed} />
        </div>

        <div className="space-y-11 lg:pt-2">
          <div>
            <h3 className="text-xl font-semibold">Before you send it</h3>
            <p key={slug} className="settle mt-2 max-w-md text-lg leading-8">{job.offer.prep}</p>
          </div>
          <div>
            <h3 className="text-xl font-semibold">Does it pay for your AI?</h3>
            <p className="mt-3 max-w-md text-xl leading-[2.1]">
              My AI plan costs <span className="whitespace-nowrap">{sign}<Type label="Your AI plan, a month" value={raw.plan} onChange={set('plan')} /></span> a month. One job takes me <Type label="Your hours for one job" value={raw.hours} onChange={set('hours')} /> hours, and I’d like <Type label="Jobs a month" value={raw.jobs} onChange={set('jobs')} /> a month.
            </p>
            <p className="mt-6 max-w-md text-lg leading-8" aria-live="polite">
              <strong className={cn(telgraf.className, 'block text-[clamp(40px,4.6vw,64px)] font-normal leading-none tracking-[-0.04em] [overflow-wrap:anywhere]')}>{money(s.left, currency)}</strong>
              <span className="mt-3 block">
                left after the plan.{' '}
                {s.toCover === null ? 'Enter a price to see how many jobs pay for it.' : `${s.toCover === 1 ? '1 job pays' : `${s.toCover} jobs pay`} for it.`}
                {s.perHour !== null && ` That’s ${money(s.perHour, currency)} for each hour you work.`}
              </span>
            </p>
            <p className="mt-4 max-w-md text-[15px] leading-6 text-soft">
              These are example figures. Put in your own. Arithmetic on the figures you typed, before tax. Not a forecast.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
