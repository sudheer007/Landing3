'use client'

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SebiDisclaimer } from "@/components/sebi-disclaimer"
import { APP_SIGNUP_URL, PRICES, appProUrl } from "@/lib/site"
import { FAQS } from "@/lib/faq"
import {
  ArrowRight,
  CalendarClock,
  Check,
  Eye,
  Filter,
  MessageSquare,
  Upload,
  Users,
  Zap,
} from 'lucide-react'

/*
 * Compliance: research tools only. No signals, targets, return promises or
 * "save X%" offers (offers need Chairman approval). Prices: ₹499 a month,
 * ₹2,499 a year through Razorpay; change them only with Chairman approval.
 */

const FREE_FEATURES = [
  "Screener with the 10 ready-made screens",
  "3 stock reports a day",
  "Fundamentals, technicals and factor scores",
  "Watchlist with live prices",
  "Earnings and dividend calendars",
  "SIP, ETF, bond and FD calculators",
]

/*
 * The app's API enforces exactly these Pro features. Keep these six lines
 * identical, and in the same order, to the in-app paywall list:
 * ScanG-Prod backend-v2/plan_features.py, served at /api/plans/features and
 * /api/payments/plans. Portfolio Watch stays first: it is what Pro sells.
 * Never add a feature here that the app does not deliver.
 */
const PRO_FEATURES = [
  "Portfolio Watch: daily in-app alerts on the stocks in your portfolio and watchlist",
  "Unlimited stock reports (Free: 3 a day)",
  "Custom screener filters (Free: pre-built screens)",
  "Institutional and insider holding data",
  "Third-party analyst consensus, rating changes and price targets, labelled with their source",
  "Portfolio tracking with P&L, including file import",
]

const tiers = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    description: "Try the screener and the stock pages before you pay.",
    icon: Filter,
    cta: "Start free",
    href: APP_SIGNUP_URL,
    features: FREE_FEATURES,
  },
  {
    name: "Pro Monthly",
    price: PRICES.monthly,
    period: "/ month",
    description: "Everything in Free, plus Portfolio Watch and the other Pro tools.",
    icon: Zap,
    cta: "Get Pro",
    href: appProUrl("premium_monthly"),
    features: PRO_FEATURES,
  },
  {
    name: "Pro Yearly",
    price: PRICES.yearly,
    period: "/ year",
    description: "The same Pro, billed once a year. That's about ₹208 a month.",
    icon: CalendarClock,
    cta: "Get Pro yearly",
    href: appProUrl("premium_yearly"),
    features: PRO_FEATURES,
  },
]

const highlights = [
  { icon: Eye,    title: "What changed today",   text: "With Pro, Portfolio Watch lists what changed on your stocks once a day after the market closes, each with its source and date." },
  { icon: Filter, title: "Screens you control",  text: "Every filter visible. With Pro, set your own value on any of them." },
  { icon: Users,  title: "Who owns it",          text: "With Pro: institutional and insider holdings, and the largest institutional holder." },
  { icon: Upload, title: "Portfolio from a PDF", text: "With Pro, import holdings from a statement or a screenshot." },
]

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white text-ink">
      <section className="relative overflow-hidden border-b border-line pt-32 pb-20">
        <div className="container relative mx-auto max-w-4xl px-4 text-center lg:px-8">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-wash px-4 py-2 text-sm text-ink">
            <Filter className="h-4 w-4" />
            Graycommit Go pricing
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Free to research. Pro to watch.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-soft">
            Start free. Pro is {PRICES.monthly} a month or {PRICES.yearly} a year, paid through Razorpay. Cancel any time in the app.
          </p>
        </div>
      </section>

      <section className="border-b border-line py-16">
        <div className="container mx-auto max-w-6xl px-4 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className="relative flex flex-col rounded-2xl border border-line bg-white p-7 transition duration-300 hover:border-brand"
              >
                <tier.icon className={`mb-5 h-7 w-7 $text-brand`} />
                <h2 className="text-xl font-semibold text-ink">{tier.name}</h2>
                <p className="mt-1 text-sm text-soft">{tier.description}</p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold text-ink">{tier.price}</span>
                  <span className="text-sm text-soft">{tier.period}</span>
                </div>

                <ul className="mt-7 flex-1 space-y-3">
                  {tier.features.map((feature, i) => {
                    // Lead each Pro card with Portfolio Watch, the reason to pay.
                    const lead = tier.features === PRO_FEATURES && i === 0
                    return (
                      <li key={feature} className={`flex items-start gap-2.5 text-sm ${lead ? "font-medium text-ink" : "text-soft"}`}>
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                        <span>{feature}</span>
                      </li>
                    )
                  })}
                </ul>

                <Button asChild size="lg" className="mt-8 w-full justify-center">
                  <Link href={tier.href} target="_blank" rel="noopener noreferrer">
                    {tier.cta}
                  </Link>
                </Button>
              </div>
            ))}
          </div>
          <SebiDisclaimer className="mx-auto mt-8 max-w-3xl text-center text-soft" />
        </div>
      </section>

      <section className="border-b border-line py-20">
        <div className="container mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          {highlights.map((f) => (
            <div key={f.title} className="rounded-lg border border-line bg-white p-6 transition hover:border-brand">
              <f.icon className="mb-4 h-6 w-6 text-brand" />
              <div className="mb-1.5 font-semibold text-ink">{f.title}</div>
              <p className="text-sm leading-6 text-soft">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-wash py-20">
        <div className="container mx-auto max-w-3xl px-4 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Questions</h2>
          </div>
          <div className="space-y-4">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-lg border border-line bg-white p-5">
                <h3 className="flex items-start gap-2.5 font-medium text-ink">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  {item.q}
                </h3>
                <p className="mt-2 pl-6 text-sm leading-6 text-soft">
                  {item.a}
                  {item.q === 'Can I get a refund?' && (
                    <> <Link href="/refunds" className="text-soft underline underline-offset-4 hover:text-ink">Read the Refund Policy</Link>.</>
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-line py-20 text-center">
        <div className="container relative mx-auto max-w-2xl px-4">
          <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Start free. Upgrade when it&apos;s worth it.</h2>
          <div className="mt-7 flex flex-col items-center gap-3">
            <Button asChild size="lg">
              <Link href={APP_SIGNUP_URL} target="_blank" rel="noopener noreferrer">
                Start free
              </Link>
            </Button>
            <Link href="/products/graycommit-go" className="text-sm text-soft underline-offset-4 hover:text-ink hover:underline">
              <ArrowRight className="mr-1 inline h-3.5 w-3.5 rotate-180" />
              Back to Graycommit Go
            </Link>
          </div>
          <SebiDisclaimer className="mx-auto mt-8 max-w-xl text-soft" />
        </div>
      </section>
    </main>
  )
}
