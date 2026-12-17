/**
 * Carry outreach utm tags from graycommit.com to the web app.
 *
 * Outreach links point here with `utm_source`, `utm_medium` and
 * `utm_campaign`. The app (markets.graycommit.com) records which link brought
 * each sign-up, but it can only see the tags if they are on the URL it opens.
 * So the first tagged visit is kept in this browser for 30 days, and every
 * link to the app gets those tags added when it is clicked.
 *
 * Pure functions with an injectable store, so they can be tested in Node.
 */

export const APP_HOST = 'markets.graycommit.com'
export const UTM_STORAGE_KEY = 'gc.utm.v1'
export const UTM_TTL_MS = 30 * 24 * 60 * 60 * 1000
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const

export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>
type Stored = { utm: Utm; at: number }
type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Plain short values only: letters, digits, '.', '_', '-' and spaces (the app normalises case). */
const VALUE = /^[A-Za-z0-9._\- ]{1,64}$/

/** The utm tags of a query string, or null when there is no usable utm_source. */
export function readUtm(search: string): Utm | null {
  let params: URLSearchParams
  try {
    params = new URLSearchParams(search)
  } catch {
    return null
  }
  const utm: Utm = {}
  for (const key of UTM_KEYS) {
    const value = params.get(key)?.trim()
    if (value && VALUE.test(value)) utm[key] = value
  }
  return utm.utm_source ? utm : null
}

/** The kept first-touch tags if they are well formed and under 30 days old; else clears them. */
export function storedUtm(now: number, store: KeyValueStore | null): Utm | null {
  if (!store) return null
  try {
    const raw = store.getItem(UTM_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Stored> | null
    const at = typeof parsed?.at === 'number' ? parsed.at : NaN
    // Re-validate: localStorage is writable by anything on the page.
    const utm = parsed?.utm ? readUtm(new URLSearchParams(parsed.utm as Record<string, string>).toString()) : null
    if (utm && at <= now && now - at <= UTM_TTL_MS) return utm
    store.removeItem(UTM_STORAGE_KEY)
  } catch {
    try {
      store.removeItem(UTM_STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }
  return null
}

/**
 * Keep the first tagged visit of the last 30 days and return the tags to carry.
 * A later tagged visit never replaces it; an untagged visit changes nothing.
 */
export function rememberUtm(search: string, now: number, store: KeyValueStore | null): Utm | null {
  const kept = storedUtm(now, store)
  if (kept) return kept
  const utm = readUtm(search)
  if (utm && store) {
    try {
      store.setItem(UTM_STORAGE_KEY, JSON.stringify({ utm, at: now } satisfies Stored))
    } catch {
      /* private mode or full storage: carry for this page only */
    }
  }
  return utm
}

/** `href` with the tags added, only for links to the app that carry no utm of their own. */
export function withUtm(href: string, utm: Utm | null): string {
  if (!utm?.utm_source) return href
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return href
  }
  if (url.hostname !== APP_HOST || url.searchParams.has('utm_source')) return href
  for (const key of UTM_KEYS) {
    const value = utm[key]
    if (value) url.searchParams.set(key, value)
  }
  return url.toString()
}
