import type { Metadata } from 'next'
import { APP_SIGNUP_URL, SITE_URL } from '@/lib/site'

/**
 * The Learn pages: plain-language explainers on public Indian market filings.
 * Data and how-to only. No tips, recommendations or market calls (see site.ts).
 */
export type LearnArticle = {
  slug: string
  /** The full <title>; already ends in "| Graycommit", so it is used as-is. */
  title: string
  description: string
  h1: string
  /** One line for the /learn index. */
  summary: string
}

export const LEARN_ARTICLES: LearnArticle[] = [
  {
    slug: 'track-corporate-actions',
    title: 'Track Results, Dividends, Splits and Bonuses | Graycommit',
    description:
      "Where Indian companies publish results, dividends, splits and bonuses, why they're easy to miss, and a free weekly routine to track the stocks you own.",
    h1: 'How to keep track of results, dividends, splits and bonuses on the stocks you own',
    summary:
      "Where companies publish these events, why they're easy to miss, and a free weekly routine for the stocks you own.",
  },
  {
    slug: 'insider-and-shareholding-changes',
    title: 'Insider Disclosures and Shareholding Changes | Graycommit',
    description:
      'What insider trading disclosures and shareholding patterns are, where Indian companies file them on NSE and BSE, and how to read one in plain words.',
    h1: 'What insider trading disclosures and shareholding changes are, and where to find them',
    summary:
      "What these two filings are, where to find them on NSE and BSE, how to read one, and what they can't tell you.",
  },
]

export function learnArticle(slug: string): LearnArticle {
  const article = LEARN_ARTICLES.find((a) => a.slug === slug)
  if (!article) throw new Error(`Unknown Learn article: ${slug}`)
  return article
}

export function learnUrl(slug: string): string {
  return `${SITE_URL}/learn/${slug}`
}

export function learnMetadata(slug: string): Metadata {
  const a = learnArticle(slug)
  const url = learnUrl(slug)
  return {
    title: { absolute: a.title },
    description: a.description,
    alternates: { canonical: url },
    openGraph: { type: 'article', siteName: 'Graycommit', locale: 'en_IN', title: a.title, description: a.description, url },
    twitter: { title: a.title, description: a.description },
  }
}

/**
 * Sign-up link for the Learn pages. Deliberately untagged: CarryUtm (src/lib/utm.ts) adds the
 * visitor's first-touch utm tags on click, and it skips links that already carry utm_source,
 * so a hard-coded tag here would re-credit an Instagram or YouTube visitor to "site".
 */
export function learnSignupUrl(): string {
  return APP_SIGNUP_URL
}
