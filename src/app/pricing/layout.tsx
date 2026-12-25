import type { Metadata } from "next"
import { FAQS, FAQ_SCHEMA_COUNT } from "@/lib/faq"

/** Same words as the visible FAQ on this page. */
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.slice(0, FAQ_SCHEMA_COUNT).map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
}

export const metadata: Metadata = {
  title: "Pricing",
  description: "Graycommit Go pricing: Free to start. Pro, with Portfolio Watch, is ₹499 a month or ₹2,499 a year through Razorpay. Stock research tools for Indian and US stocks, not investment advice.",
  alternates: { canonical: "https://graycommit.com/pricing" },
  openGraph: {
    title:       "Pricing — Graycommit Go",
    description: "Free to research. Pro to watch: Portfolio Watch, custom screens and ownership data. ₹499 a month or ₹2,499 a year, for your own research.",
    url:         "https://graycommit.com/pricing",
  },
}

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      {children}
    </>
  )
}
