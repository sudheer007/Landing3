import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Pricing",
  description: "Graycommit Go pricing: Free to start. Pro is ₹499 a month or ₹2,499 a year through Razorpay. Stock research tools for Indian and US stocks, not investment advice.",
  alternates: { canonical: "https://graycommit.com/pricing" },
  openGraph: {
    title:       "Pricing — Graycommit Go",
    description: "Free to start. Pro ₹499 a month or ₹2,499 a year. Screener, fundamentals, technicals and ownership data for your own research.",
    url:         "https://graycommit.com/pricing",
  },
}

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
