import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CarryUtm } from "@/components/carry-utm";
import { LIVE_QUERY } from "@/components/story/beats";
import { CONTACT_EMAIL, INSTAGRAM_URL, SITE_URL, YOUTUBE_URL } from "@/lib/site";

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
const TITLE    = "Graycommit: put the AI you pay for to work";
const DESC     = "You already pay for ChatGPT or Claude. Give it a job: content first, then ads, for businesses that pay you for the work. Free, with no income promises.";

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default:  TITLE,
    template: "%s | Graycommit",
  },

  description: DESC,

  keywords: [
    "put your AI subscription to work",
    "earn with ChatGPT or Claude",
    "make content with AI",
    "make ads with AI",
    "AI content for businesses",
    "Graycommit",
  ],

  authors:     [{ name: "Graycommit", url: BASE_URL }],
  creator:     "Graycommit",
  publisher:   "Graycommit",
  category:    "Business",
  applicationName: "Graycommit",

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

/**
 * Pins the homepage story before the first paint, when motion is welcome and
 * the screen has room (story.css, `.live`). If the page's JavaScript hasn't
 * started after five seconds, the story becomes an ordinary page again. The
 * header sets `data-ready` when it starts.
 */
const LIVE_FLAG = `(function(d){if(matchMedia('${LIVE_QUERY}').matches)d.classList.add('live');setTimeout(function(){if(!('ready' in d.dataset))d.classList.remove('live')},5000)})(document.documentElement)`;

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
    description: "Graycommit gives the AI subscription people already pay for a job, making content and ads for businesses, and makes Graycommit Go, a research app for Indian and US stocks.",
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
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${geistSans.variable} ${geistMono.variable} scroll-smooth`} suppressHydrationWarning>
      <head>
        <meta name="format-detection"  content="telephone=no, date=no, email=no, address=no" />
        <script dangerouslySetInnerHTML={{ __html: LIVE_FLAG }} />
        {/* Structured data — all schemas in one array for efficiency */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <Header />
        {children}
        <Footer />
        <CarryUtm />
      </body>
    </html>
  );
}
