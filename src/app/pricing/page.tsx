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
    accent: "text-slate-300",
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
    accent: "text-emerald-300",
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
    accent: "text-cyan-300",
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
    <main className="min-h-screen bg-[#05070b] text-white">
      <section className="relative overflow-hidden border-b border-white/10 pt-32 pb-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(16,185,129,0.16),transparent_30%),radial-gradient(circle_at_80%_15%,rgba(34,211,238,0.14),transparent_28%)]" />
        <div className="container relative mx-auto max-w-4xl px-4 text-center lg:px-8">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-100">
            <Filter className="h-4 w-4" />
            Graycommit Go pricing
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Free to research. Pro to watch.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Start free. Pro is {PRICES.monthly} a month or {PRICES.yearly} a year, paid through Razorpay. Cancel any time in the app.
          </p>
        </div>
      </section>

      <section className="border-b border-white/10 py-16">
        <div className="container mx-auto max-w-6xl px-4 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className="relative flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition duration-300 hover:-translate-y-1 hover:border-white/20"
              >
                <tier.icon className={`mb-5 h-7 w-7 ${tier.accent}`} />
                <h2 className="text-xl font-semibold text-white">{tier.name}</h2>
                <p className="mt-1 text-sm text-slate-400">{tier.description}</p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold text-white">{tier.price}</span>
                  <span className="text-sm text-slate-400">{tier.period}</span>
                </div>

                <ul className="mt-7 flex-1 space-y-3">
                  {tier.features.map((feature, i) => {
                    // Lead each Pro card with Portfolio Watch, the reason to pay.
                    const lead = tier.features === PRO_FEATURES && i === 0
                    return (
                      <li key={feature} className={`flex items-start gap-2.5 text-sm ${lead ? "font-medium text-white" : "text-slate-300"}`}>
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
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
          <SebiDisclaimer className="mx-auto mt-8 max-w-3xl text-center text-slate-400" />
        </div>
      </section>

      <section className="border-b border-white/10 py-20">
        <div className="container mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          {highlights.map((f) => (
            <div key={f.title} className="rounded-lg border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-emerald-300/30">
              <f.icon className="mb-4 h-6 w-6 text-emerald-300" />
              <div className="mb-1.5 font-semibold text-white">{f.title}</div>
              <p className="text-sm leading-6 text-slate-400">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 bg-[#070a10] py-20">
        <div className="container mx-auto max-w-3xl px-4 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Questions</h2>
          </div>
          <div className="space-y-4">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
                <h3 className="flex items-start gap-2.5 font-medium text-white">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                  {item.q}
                </h3>
                <p className="mt-2 pl-6 text-sm leading-6 text-slate-400">
                  {item.a}
                  {item.q === 'Can I get a refund?' && (
                    <> <Link href="/refunds" className="text-slate-300 underline underline-offset-4 hover:text-white">Read the Refund Policy</Link>.</>
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/10 py-20 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.18),transparent_34%)]" />
        <div className="container relative mx-auto max-w-2xl px-4">
          <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Start free. Upgrade when it&apos;s worth it.</h2>
          <div className="mt-7 flex flex-col items-center gap-3">
            <Button asChild size="lg">
              <Link href={APP_SIGNUP_URL} target="_blank" rel="noopener noreferrer">
                Start free
              </Link>
            </Button>
            <Link href="/" className="text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline">
              <ArrowRight className="mr-1 inline h-3.5 w-3.5 rotate-180" />
              Back to the overview
            </Link>
          </div>
          <SebiDisclaimer className="mx-auto mt-8 max-w-xl text-slate-400" />
        </div>
      </section>
    </main>
  )
}
