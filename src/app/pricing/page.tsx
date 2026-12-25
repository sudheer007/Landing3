import Link from "next/link"
import { ArrowUpRight, Check } from "lucide-react"
import { LightField } from "@/components/light-field"
import { order } from "@/components/order"
import { Reveal } from "@/components/reveal"
import { SebiDisclaimer } from "@/components/sebi-disclaimer"
import { telgraf } from "@/app/fonts/fonts"
import { APP_SIGNUP_URL, GO_PATH, PRICES, appProUrl } from "@/lib/site"
import { FAQS } from "@/lib/faq"
import { cn } from "@/lib/utils"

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
    look: "border border-line bg-panel text-fg",
    cta: "Start free",
    href: APP_SIGNUP_URL,
    features: FREE_FEATURES,
  },
  {
    name: "Pro Monthly",
    price: PRICES.monthly,
    period: "/ month",
    description: "Everything in Free, plus Portfolio Watch and the other Pro tools.",
    look: "bg-ultra text-fg",
    cta: "Get Pro",
    href: appProUrl("premium_monthly"),
    features: PRO_FEATURES,
  },
  {
    name: "Pro Yearly",
    price: PRICES.yearly,
    period: "/ year",
    description: "The same Pro, billed once a year. That's about ₹208 a month.",
    look: "bg-gradient-to-br from-peach to-coral text-ink",
    cta: "Get Pro yearly",
    href: appProUrl("premium_yearly"),
    features: PRO_FEATURES,
  },
]

const highlights = [
  { title: "What changed today",   text: "With Pro, Portfolio Watch lists what changed on your stocks once a day after the market closes, each with its source and date." },
  { title: "Screens you control",  text: "Every filter visible. With Pro, set your own value on any of them." },
  { title: "Who owns it",          text: "With Pro: institutional and insider holdings, and the largest institutional holder." },
  { title: "Portfolio from a PDF", text: "With Pro, import holdings from a statement or a screenshot." },
]

const h2 = cn(telgraf.className, "h2")

export default function PricingPage() {
  return (
    <main>
      <section className="relative overflow-hidden pb-24 pt-32 lg:pb-36 lg:pt-44">
        <LightField shape="surface" layout="behind" className="h-[90svh]" />
        <div className="wrap relative">
          <p className="text-xl font-semibold text-sky">Graycommit Go pricing</p>
          <h1 className={cn(telgraf.className, "mt-4 text-[clamp(32px,5.6vw,82px)] leading-none tracking-[-0.035em] text-balance")}>Free to research. Pro to watch.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-soft sm:text-xl sm:leading-9">
            Start free. Pro is {PRICES.monthly} a month or {PRICES.yearly} a year, paid through Razorpay. Cancel any time in the app.
          </p>

          <Reveal each className="mt-14 grid gap-4 lg:grid-cols-3">
            {tiers.map((tier, i) => (
              <div key={tier.name} style={order(i * 1.6)} className={cn("flex flex-col rounded-[28px] p-6 sm:p-9", tier.look, i === 0 && "!bg-void/85")}>
                <h2 className="text-xl font-semibold">{tier.name}</h2>
                <p className="mt-5 flex items-baseline gap-2">
                  <span className={cn(telgraf.className, "text-[52px] leading-none tracking-[-0.03em]")}>{tier.price}</span>
                  <span className="text-lg">{tier.period}</span>
                </p>
                <p className="mt-5 leading-7">{tier.description}</p>

                <ul className={cn("mt-7 flex-1 space-y-3 border-t pt-7", i === 2 ? "border-ink/30" : "border-white/25")}>
                  {tier.features.map((feature, n) => {
                    // Lead each Pro card with Portfolio Watch, the reason to pay.
                    const lead = tier.features === PRO_FEATURES && n === 0
                    return (
                      <li key={feature} className={cn("flex items-start gap-3 leading-6", lead && "font-semibold")}>
                        <Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    )
                  })}
                </ul>

                <Link
                  href={tier.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn("btn mt-9 w-full", i === 2 ? "bg-ink text-fg hover:bg-deep" : "btn-warm")}
                >
                  {tier.cta}
                  <ArrowUpRight aria-hidden className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </Reveal>
          <SebiDisclaimer className="mt-8 max-w-3xl text-soft" />
        </div>
      </section>

      <section className="pb-24 lg:pb-36">
        <Reveal as="dl" each className="wrap grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((f, i) => (
            <div key={f.title} style={order(i * 1.4)} className="record-row pt-6">
              <dt className="text-xl font-semibold">{f.title}</dt>
              <dd className="mt-3 leading-7 text-soft">{f.text}</dd>
            </div>
          ))}
        </Reveal>
      </section>

      <section id="faq" className="scroll-mt-16 bg-deep py-24 lg:py-36">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <h2 className={cn(h2, "lg:sticky lg:top-28 lg:self-start")}>Questions</h2>
          <dl>
            {FAQS.map((item) => (
              <Reveal key={item.q} className="border-t border-line py-7">
                <dt className="text-xl font-semibold">{item.q}</dt>
                <dd className="mt-2 max-w-2xl text-lg leading-8 text-soft">
                  {item.a}
                  {item.q === 'Can I get a refund?' && (
                    <> <Link href="/refunds" className="text-sky underline underline-offset-4 hover:text-fg">Read the Refund Policy</Link>.</>
                  )}
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="py-24 lg:py-36">
        <Reveal className="wrap">
          <h2 className={h2}>Start free. Upgrade when it’s worth it.</h2>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={APP_SIGNUP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-warm">
              Start free
              <ArrowUpRight aria-hidden className="h-4 w-4" />
            </Link>
            <Link href={GO_PATH} className="btn btn-quiet">See what Go does</Link>
          </div>
          <SebiDisclaimer className="mt-6 max-w-xl text-soft" />
        </Reveal>
      </section>
    </main>
  )
}
