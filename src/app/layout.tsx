import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./memo.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CarryUtm } from "@/components/carry-utm";
import { CONTACT_EMAIL, INSTAGRAM_URL, SITE_URL, YOUTUBE_URL } from "@/lib/site";
import { FAQS, FAQ_SCHEMA_COUNT } from "@/lib/faq";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const BASE_URL = SITE_URL;
const TITLE    = "Graycommit | AI for equity research teams";
const DESC = "Explore a working investment memo prototype for equity research teams. Compare past assumptions with company filings, inspect sources and draft a review.";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default:  TITLE,
    template: "%s | Graycommit",
  },

  description: DESC,

  keywords: [
    "stock screener India",
    "NSE stock screener",
    "institutional holding",
    "stock research app",
    "fundamental analysis",
    "technical indicators",
    "portfolio tracker India",
    "Graycommit Go",
  ],

  authors:     [{ name: "Graycommit", url: BASE_URL }],
  creator:     "Graycommit",
  publisher:   "Graycommit",
  category:    "Finance",
  applicationName: "Graycommit Go",

  robots: {
    index:          true,
    follow:         true,
    googleBot: {
      index:               true,
      follow:              true,
      "max-image-preview": "large",
      "max-snippet":       -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type:        "website",
    locale:      "en_IN",
    url:         BASE_URL,
    siteName:    "Graycommit",
    title:       TITLE,
    description: DESC,
    images: [
      {
        url:    `${BASE_URL}/logo.png`,
        width:  512,
        height: 512,
        alt:    "Graycommit",
      },
    ],
  },

  twitter: {
    card:        "summary_large_image",
    title:       TITLE,
    description: DESC,
    images:      [`${BASE_URL}/logo.png`],
    creator:     "@graycommit",
    site:        "@graycommit",
  },

  alternates: {
    canonical: BASE_URL,
  },

  other: {
    // llms.txt — tells AI crawlers where to find the structured product description
    "llms-txt": `${BASE_URL}/llms.txt`,
  },
};

const jsonLd = [
  // ── Organization ────────────────────────────────────────
  {
    "@context": "https://schema.org",
    "@type":    "Organization",
    "@id":      `${BASE_URL}/#organization`,
    name:       "Graycommit",
    url:        BASE_URL,
    logo: {
      "@type":      "ImageObject",
      url:          `${BASE_URL}/logo.png`,
      width:        512,
      height:       512,
    },
    description: "Graycommit builds data and research tools for investors. Its product is Graycommit Go, a stock research app for Indian and US stocks.",
    contactPoint: {
      "@type":       "ContactPoint",
      contactType:   "customer support",
      email:         CONTACT_EMAIL,
    },
    sameAs: [INSTAGRAM_URL, YOUTUBE_URL],
  },

  // ── WebSite ──────────────────────────────────────────────
  {
    "@context":      "https://schema.org",
    "@type":         "WebSite",
    "@id":           `${BASE_URL}/#website`,
    url:             BASE_URL,
    name:            "Graycommit",
    publisher:       { "@id": `${BASE_URL}/#organization` },
  },

  // ── SoftwareApplication (Graycommit Go) ─────────────────
  {
    "@context":           "https://schema.org",
    "@type":              "SoftwareApplication",
    "@id":                `${BASE_URL}/#product`,
    name:                 "Graycommit Go",
    applicationCategory:  "FinanceApplication",
    applicationSubCategory: "StockScreener",
    operatingSystem:      "Web, Android",
    url:                  BASE_URL,
    description:          "Graycommit Go provides stock research tools for Indian and US equities.",
    offers: [
      {
        "@type":         "Offer",
        name:            "Free",
        price:           "0",
        priceCurrency:   "INR",
      },
      {
        "@type":         "Offer",
        name:            "Pro Monthly",
        price:           "499",
        priceCurrency:   "INR",
        priceSpecification: { "@type": "UnitPriceSpecification", price: "499", priceCurrency: "INR", billingDuration: "P1M" },
        description:     "Billed monthly through Razorpay. Cancel any time.",
      },
      {
        "@type":         "Offer",
        name:            "Pro Yearly",
        price:           "2499",
        priceCurrency:   "INR",
        priceSpecification: { "@type": "UnitPriceSpecification", price: "2499", priceCurrency: "INR", billingDuration: "P1Y" },
        description:     "Billed yearly through Razorpay. Cancel any time.",
      },
    ],
    creator: { "@id": `${BASE_URL}/#organization` },
  },

  // ── FAQ (Pricing) — same words as the visible FAQ ───────
  {
    "@context": "https://schema.org",
    "@type":    "FAQPage",
    mainEntity: FAQS.slice(0, FAQ_SCHEMA_COUNT).map(({ q, a }) => ({
      "@type": "Question",
      name:    q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  },
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <meta name="format-detection"  content="telephone=no, date=no, email=no, address=no" />
        {/* Structured data — all schemas in one array for efficiency */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
        <Header />
        {children}
        <Footer />
        <CarryUtm />
      </body>
    </html>
  );
}
