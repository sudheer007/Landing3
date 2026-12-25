import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CarryUtm } from "@/components/carry-utm";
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
const TITLE    = "Graycommit: make superintelligence earn you dollars";
const DESC     = "Turn the AI subscription you already pay for into paid work: six jobs people need done, the prompts and steps, and a first message to send. Free, with no income promises.";

export const viewport: Viewport = { themeColor: "#05071a", colorScheme: "dark" };

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default:  TITLE,
    template: "%s | Graycommit",
  },

  description: DESC,

  keywords: [
    "make money with AI subscription",
    "AI side income",
    "AI freelancing playbooks",
    "high leverage AI work",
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
 * Lets globals.css hide things until they scroll into view, but only while the
 * page's JavaScript is alive: if it hasn't started after five seconds,
 * everything is shown. The header sets `data-ready` when it starts.
 */
const MOTION_FLAG = `(function(d){d.classList.add('js');setTimeout(function(){if(!('ready' in d.dataset))d.classList.remove('js')},5000)})(document.documentElement)`;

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
    description: "Graycommit publishes playbooks for doing paid work with an AI subscription, and makes Graycommit Go, a research app for Indian and US stocks.",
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
    <html lang="en-IN" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <meta name="format-detection"  content="telephone=no, date=no, email=no, address=no" />
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />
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
