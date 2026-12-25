import type { Buyer, Playbook } from '@/lib/playbooks'

/** The sums and the wording behind "Write your first offer". No earnings are ever suggested. */

export const CURRENCIES = {
  USD: { sign: '$', name: 'US dollars', locale: 'en-US' },
  INR: { sign: '₹', name: 'Indian rupees', locale: 'en-IN' },
} as const

export type Currency = keyof typeof CURRENCIES

export type Figures = { plan: number; price: number; jobs: number; hours: number }

/** Example figures only, and labelled as such wherever they appear. */
export const EXAMPLE: Record<Currency, Figures> = {
  USD: { plan: 20, price: 500, jobs: 2, hours: 10 },
  INR: { plan: 2000, price: 25000, jobs: 2, hours: 10 },
}

/** Whole amounts, with a real minus sign when negative. */
export function money(amount: number, currency: Currency): string {
  const { sign, locale } = CURRENCIES[currency]
  const whole = Math.round(amount)
  return `${whole < 0 ? '−' : ''}${sign}${Math.abs(whole).toLocaleString(locale)}`
}

/** Arithmetic on the visitor's own numbers. Anything that isn't a positive number counts as zero. */
export function sums(raw: Figures) {
  const safe = (n: number) => (Number.isFinite(n) && n > 0 ? Math.min(n, 1e9) : 0)
  const [plan, price, jobs, hours] = [safe(raw.plan), safe(raw.price), safe(raw.jobs), safe(raw.hours)]
  const income = price * jobs
  const left = income - plan
  const worked = jobs * hours
  return {
    // The figures as counted, so the words beside the sums always match them.
    plan,
    price,
    jobs,
    income,
    left,
    /** Jobs needed to pay for the plan, or null without a price. */
    toCover: price > 0 ? Math.ceil(plan / price) : null,
    /** What's left for each hour worked, or null when there's nothing to divide. */
    perHour: worked > 0 && left > 0 ? left / worked : null,
  }
}

export function firstMessage(job: Playbook, buyer: Buyer, price: string): string {
  const body = job.offer.message
    .replace('{hook}', buyer.hook)
    .replace('{input}', buyer.input)
    .replace('{price}', price)
  // One kind of apostrophe, whichever file the words came from.
  return `Hi [name],\n\n${body}\n\n[your name]`.replace(/'/g, '’')
}
