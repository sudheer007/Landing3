/**
 * Site-wide facts for graycommit.com. Change them here, not in pages.
 *
 * Graycommit is not registered with SEBI, so this site sells data and
 * research tools only: no tips, recommendations, target prices, signals or
 * return promises anywhere.
 */

export const SITE_URL = 'https://graycommit.com'

/** Live web app sign-up (the app's /login screen opens in "Create account" mode). */
export const APP_SIGNUP_URL = 'https://markets.graycommit.com/login'

/** Sign-up that goes straight on to the chosen Pro plan's checkout (the app's /login?next=subscribe handoff). */
export const appProUrl = (plan: 'premium_monthly' | 'premium_yearly') =>
  `${APP_SIGNUP_URL}?next=subscribe&plan=${plan}`

/** Graycommit Go's page, and its one-line description wherever the product is listed. */
export const GO_PATH = '/products/graycommit-go'
export const GO_TAGLINE = 'The metadata system for your intelligence on public companies and ETFs.'

export const COMPANY_NAME = 'Ritlo Technologies Private Limited'

export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.graycommit.markets'

/** The app's account-deletion page (also linked from the Play listing). */
export const DELETE_ACCOUNT_URL = 'https://markets.graycommit.com/delete-account'

export const INSTAGRAM_URL = 'https://www.instagram.com/graycommit_scanner/'
export const YOUTUBE_URL = 'https://www.youtube.com/@Graycommit'

export const CONTACT_EMAIL = 'info@graycommit.com'

export const SEBI_DISCLAIMER =
  'Graycommit is not registered with SEBI as an investment adviser or research analyst. We provide data and tools for your own research, not investment advice.'

export const PRICES = {
  monthly: '₹499',
  yearly: '₹2,499',
} as const
