'use client'

import { useEffect, useRef } from 'react'

/**
 * An illustrative landscape, independent of prices. Each layer is a projected
 * dot grid. Cache it once, then composite at different depths while it moves.
 */
const bell = (x: number, center: number, width: number) =>
  Math.exp(-(((x - center) / width) ** 2))

function height(x: number, z: number, layer: number) {
  const wave = Math.sin(x * 15 + z * 4) * 0.024 + Math.sin(22 * x - z * 6) * 0.016
  if (layer === 0) {
    return 0.675 + z * .15 + wave
      - .25 * bell(x, .60 + z * .12, .12)
      - .35 * bell(x, 1.04 - z * .09, .16)
  }
  if (layer === 1) {
    return .75 + z * .19 + wave
      - (.49 - .16 * z) * bell(x, .799 + z * .14, .107 + z * .043)
      - .12 * bell(x, .622 - z * .09, .081)
      - .17 * bell(x, 1.11 - z * .2, .09)
      - .058 * bell(x, .716 + z * .07, .032)
  }
  return .836 + z * .28 + wave
    - .19 * bell(x, .69 - z * .21, .148)
    - .28 * bell(x, 1.037 + z * .09, .128)
    - .067 * bell(x, .16 + z * .15, .14)
}

function renderLayer(w: number, h: number, layer: number, density: number) {
  const plane = document.createElement('canvas')
  plane.width = Math.ceil(w * density * 1.12)
  plane.height = Math.ceil(h * density)
  const ctx = plane.getContext('2d')!
  ctx.scale(density, density)
  ctx.translate(w * .06, 0)
  let seed = 71
  const noise = () => {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const lines = [66, 134, 85][layer]
  const spacing = Math.max(3.2, w / 425)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < lines; i++) {
    const z = i / lines
    const brightness = .42 + .52 * Math.cos(z * 3.6) ** 4 + .08 * noise()
    const step = spacing * (.84 + .48 * z)
    const shade = layer === 0 ? .47 : 1
    const ridge = i % 19 === 0
    ctx.beginPath()
    for (let j = -Math.ceil(.6 * w / step); j < .6 * w / step; j++) {
      const x = w * (.5 + .078 * Math.sin(z * 3.8)) + j * step
      const y = height(x / w, z, layer) * h
      ctx.lineTo(x, y)
      const light = bell(x / w, .795 + .19 * z, .13)
      const shine = noise() > .98
      const size = (shine ? 1.85 : .57 + noise() * .77) * (1 + .25 * z)
      ctx.globalAlpha = Math.min(1, (shine ? .97 : brightness * (.29 + noise() * .66)) * shade)
      ctx.fillStyle = shine || noise() < light * .55 ? '#a5e2ff' : '#2889ff'
      ctx.fillRect(x, y, size, size)
    }
    ctx.globalAlpha = shade * brightness * (ridge ? .6 : .19)
    ctx.lineWidth = ridge ? .88 : .53
    ctx.strokeStyle = ridge ? '#63baff' : '#2381fe'
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'destination-in'
  const fade = ctx.createLinearGradient(0, 0, 0, h)
  fade.addColorStop(0, '#000')
  fade.addColorStop(.62, '#000')
  fade.addColorStop(.83, '#0007')
  fade.addColorStop(.98, '#0000')
  ctx.fillStyle = fade
  ctx.fillRect(-.06 * w, 0, 1.12 * w, h)
  return plane
}

export function MarketTerrain({ moving }: { moving: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const playback = useRef<(run: boolean) => void>(() => {})

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    if (!ctx) return
    let frame = 0, last = 0, w = 0, h = 0, offset = 0
    let planes: HTMLCanvasElement[] = []
    let running = false, time = 0
    const draw = (now: number) => {
      if (running) frame = requestAnimationFrame(draw)
      if (now - last < 32 && last) return
      if (last && running) time += Math.min(64, now - last) * .001
      last = now
      const t = time
      ctx.clearRect(0, 0, el.width, el.height)
      ctx.save()
      ctx.translate(offset, 0)
      ctx.globalCompositeOperation = 'lighter'
      planes.forEach((plane, index) => {
        const dx = Math.sin(t * .31 + index * 2) * (.008 + index * .006)
        const dy = Math.sin(t * .44 + index * 1.6) * .011
        ctx.drawImage(plane, (dx - .06) * w, dy * h, w * 1.12, h)
        if (!index) return
        for (let i = 0; i < 42; i++) {
          const x = (i * .618 + t * .023 + index * .31) % 1.1
          const y = height(x, (i * .31) % .85, index)
          const alpha = .5 + .5 * Math.sin(i * 17 + t * 1.3)
          ctx.globalAlpha = alpha * Math.max(0, Math.min(1, (.89 - y) * 7))
          ctx.fillStyle = '#bdeaff'
          ctx.beginPath()
          ctx.arc((x + dx) * w, (y + dy) * h, 1.65, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
      })
      ctx.restore()
    }
    const resize = () => {
      cancelAnimationFrame(frame)
      const width = el.clientWidth
      h = el.clientHeight
      if (!width || !h) return
      w = Math.max(width, .98 * h)
      offset = (width - w) * .94
      const dpr = Math.min(devicePixelRatio, 2, 2450 / w, Math.sqrt(3500000 / (w * h)))
      el.width = width * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      planes = [0, 1, 2].map(index => renderLayer(w, h, index, dpr))
      last = 0
      draw(performance.now())
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(el)
    playback.current = run => {
      running = run
      cancelAnimationFrame(frame)
      last = 0
      if (run && planes.length) frame = requestAnimationFrame(draw)
    }
    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
    }
  }, [])

  useEffect(() => { playback.current(moving) }, [moving])

  return <canvas className="gc-terrain" ref={canvas} aria-hidden="true" />
}
