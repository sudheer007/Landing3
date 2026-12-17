'use client'

import { useEffect } from 'react'

import { rememberUtm, withUtm } from '@/lib/utm'

function localStore(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * Adds the visitor's first-touch utm tags to every link to the web app at the
 * moment it is used (click, middle-click, or the right-click menu), so the app
 * can tell which outreach channel brought each sign-up. Renders nothing; the
 * links in the HTML stay clean for crawlers. See src/lib/utm.ts.
 */
export function CarryUtm() {
  useEffect(() => {
    const utm = rememberUtm(window.location.search, Date.now(), localStore())
    if (!utm) return

    const decorate = (event: Event) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const link = target.closest('a[href]')
      if (!(link instanceof HTMLAnchorElement)) return
      const next = withUtm(link.href, utm)
      if (next !== link.href) link.href = next
    }

    const events = ['click', 'auxclick', 'contextmenu'] as const
    // Capture phase: runs before the browser follows the link.
    events.forEach((name) => document.addEventListener(name, decorate, true))
    return () => events.forEach((name) => document.removeEventListener(name, decorate, true))
  }, [])

  return null
}
