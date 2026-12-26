'use client'

import { useEffect, useRef, useState } from 'react'
import { drawVolume } from '@/lib/volume'

export function MemoVolume() {
  const surface = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(true)
  const time = useRef(0)
  useEffect(() => {
    const mode = matchMedia('(prefers-reduced-motion: reduce)')
    const setMode = () => setPaused(mode.matches)
    setMode()
    mode.addEventListener('change', setMode)
    return () => mode.removeEventListener('change', setMode)
  }, [])
  useEffect(() => {
    const el = surface.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    let last = 0, id = 0
    let target = .5, cursor = .5, visible = true
    const draw = (now: number) => {
      if (!paused && visible) id = requestAnimationFrame(draw)
      if (last && now - last < 32) return
      if (last) time.current += Math.min(70, now - last) / 1000
      last = now
      cursor += (target - cursor) * .09
      drawVolume(ctx, time.current, cursor + .19 * Math.sin(time.current * .65))
    }
    const size = () => {
      cancelAnimationFrame(id)
      const ratio = Math.min(2, Math.max(1, el.clientWidth * devicePixelRatio / 840))
      el.width = 840 * ratio
      el.height = 640 * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      last = 0
      draw(performance.now())
    }
    const move = (event: PointerEvent) => {
      target = Math.min(1, Math.max(0, event.offsetX / el.clientWidth))
    }
    const leave = () => { target = .5 }
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(id)
      last = 0
      if (visible) draw(performance.now())
    })
    const resize = new ResizeObserver(size)
    resize.observe(el)
    view.observe(el)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      resize.disconnect()
      view.disconnect()
      cancelAnimationFrame(id)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [paused])
  return (
    <figure className="mv-art">
      <canvas ref={surface} aria-hidden="true" />
      <figcaption>
        <span>Fig. 01</span><span>Revision history</span>
        <button aria-label={paused ? 'Animate pages' : 'Pause pages'} onClick={() => setPaused(!paused)}>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M4 1 15 8 4 15Z' : 'M3 1h3v14H3zm7 0h3v14h-3z'} />
          </svg>
        </button>
      </figcaption>
    </figure>
  )
}
