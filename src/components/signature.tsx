'use client'

import { useEffect, useRef } from 'react'
import { LIVE_QUERY } from '@/components/story/beats'
import { createPen } from '@/lib/pen/draw'
import { SIGNATURE, on, traced } from '@/lib/pen/ink'
import { inOut, mix, rad, tipAt } from '@/lib/pen/pose'

/**
 * The pen signs the letter when it comes into view, and again whenever `times`
 * goes up. Without motion or WebGL the signature is simply there.
 */
export function Signature({ times }: { times: number }) {
  const box = useRef<HTMLDivElement>(null)
  const sign = useRef<(() => void) | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el || !window.matchMedia(LIVE_QUERY).matches) return
    const canvas = document.createElement('canvas')
    const pen = createPen(canvas)
    if (!pen) return
    canvas.setAttribute('aria-hidden', 'true')
    // The pen is bigger than the signature, so its canvas reaches past the box.
    const [left, top, right, bottom] = [20, 60, 220, 190]
    canvas.style.cssText = `position:absolute;left:${-left}px;top:${-top}px;width:calc(100% + ${left + right}px);height:calc(100% + ${top + bottom}px);pointer-events:none;max-width:none`
    el.append(canvas)

    const path = el.querySelector('path')!
    path.style.strokeDasharray = '1 1.02'
    path.style.strokeDashoffset = '1'
    let raf = 0
    let begun = 0
    let t = 0

    const show = () => {
      const { width, height } = el.getBoundingClientRect()
      const scale = height / 200
      const line = traced(SIGNATURE, left, top, scale)
      const hand = { len: Math.min(width * 0.66, height * 2.4), turn: rad(41), tilt: rad(33), spin: rad(-30), click: 1 }
      pen.resize(width + left + right, height + top + bottom, Math.min(window.devicePixelRatio || 1, 2))
      const written = Math.min(1, t / 0.86)
      path.style.strokeDashoffset = String(1 - written)
      const writing = tipAt(...on(line, written), { ...hand, turn: hand.turn + Math.sin(t * 34) * 0.04 })
      // Then it's put down beside the name.
      const { len } = hand
      const down = { x: left + 640 * scale + len * 0.36, y: top + 128 * scale, z: len * 0.062, len, turn: rad(14), tilt: 0, spin: rad(-26), click: 0 }
      pen.draw(t < 0.86 ? writing : mix(writing, down, inOut((t - 0.86) / 0.14), 20), { page: [1, 1, 1], shadow: 1 })
    }
    const step = (now: number) => {
      begun ||= now
      t = Math.min(1, (now - begun) / 2300)
      show()
      if (t < 1) raf = requestAnimationFrame(step)
    }
    sign.current = () => {
      cancelAnimationFrame(raf)
      begun = 0
      raf = requestAnimationFrame(step)
    }

    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      sign.current?.()
    }, { threshold: 0.9 })
    seen.observe(el)
    const resized = new ResizeObserver(show)
    resized.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      seen.disconnect()
      resized.disconnect()
      sign.current = null
      pen.stop()
      canvas.remove()
      path.style.strokeDasharray = path.style.strokeDashoffset = ''
    }
  }, [])

  useEffect(() => { if (times > 0) sign.current?.() }, [times])

  return (
    <div ref={box} className="pointer-events-none relative mt-2 h-24">
      <svg aria-hidden viewBox="0 0 600 200" className="h-full overflow-visible">
        <path d={SIGNATURE} pathLength={1} fill="none" stroke="rgb(var(--ink))" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
