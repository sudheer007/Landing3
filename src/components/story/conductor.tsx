'use client'

import { useEffect } from 'react'
import { LIVE_QUERY } from './beats'

/**
 * Pins the story and lets the scroll run it, when motion is welcome and the
 * screen has room. The script in layout.tsx sets `live` before the first
 * paint, so nothing jumps; this takes it away again if the pen can't be drawn.
 */
export function Conductor() {
  useEffect(() => {
    const story = document.querySelector<HTMLElement>('[data-story]')
    if (!story) return
    const root = document.documentElement
    const fits = window.matchMedia(LIVE_QUERY)
    let stop: (() => void) | null = null
    let gone = false

    const set = async () => {
      if (!fits.matches) {
        stop?.()
        stop = null
        root.classList.remove('live')
        return
      }
      const { conduct } = await import('./conduct')
      if (gone || stop || !fits.matches) return
      root.classList.add('live')
      stop = conduct(story)
      if (!stop) root.classList.remove('live')
    }

    set()
    fits.addEventListener('change', set)
    return () => {
      gone = true
      fits.removeEventListener('change', set)
      stop?.()
    }
  }, [])
  return null
}
