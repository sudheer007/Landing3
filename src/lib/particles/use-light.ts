import { useEffect, useRef, type RefObject } from 'react'
import { ParticleEngine, type Frame } from './engine'
import type { ShapeName } from './shapes'

export type Tick = {
  /** Seconds of motion so far. Stands still when motion is paused or reduced. */
  time: number
  /** Seconds since the last frame. */
  dt: number
  width: number
  height: number
  /** The visitor asked their device for less motion. */
  still: boolean
  pointer: { x: number; y: number; force: number }
}

/** Where the "Pause motion" button keeps its state (see motion-toggle.tsx). */
export const motionPaused = () => document.documentElement.dataset.motion === 'off'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Runs a light field on a canvas. It draws only while the canvas is on screen,
 * eases off on slow devices, and does nothing at all without WebGL.
 */
export function useLight(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  shapes: ShapeName[],
  frame: (tick: Tick) => Frame
) {
  const latest = useRef(frame)
  useEffect(() => { latest.current = frame })
  const names = shapes.join()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const small = window.innerWidth < 768
    const boot = () => ParticleEngine.create(canvas, small ? 10000 : 24000)
    let engine = boot()
    if (!engine) return

    let sharpness = Math.min(window.devicePixelRatio || 1, 2)
    let [width, height] = [0, 0]
    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      // Never more than about four million pixels, whatever the screen.
      const scale = Math.min(sharpness, Math.sqrt(4e6 / Math.max(1, width * height)))
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      drawnState = ''
    }

    let drawnState = ''
    let raf = 0
    let last = 0
    let time = 1.2
    let slow = 0
    let frames = 0
    let easings = 0
    const pointer = { x: 0, y: 0, force: 0 }
    const target = { x: 0, y: 0, force: 0 }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016
      last = now
      const still = reducedMotion()
      if (!still && !motionPaused()) time += dt

      const ease = 1 - Math.exp(-dt * 6)
      pointer.x += (target.x - pointer.x) * ease
      pointer.y += (target.y - pointer.y) * ease
      pointer.force += ((still ? 0 : target.force) - pointer.force) * ease

      const f = latest.current({ time, dt, width, height, still, pointer })
      // Nothing moved: keep the picture that's there.
      const state = `${f.from}${f.to}${f.mix.toFixed(4)}${time.toFixed(3)}${f.x.toFixed(3)}${f.y.toFixed(3)}${f.radius | 0}${(f.dawn ?? 0).toFixed(3)}${(f.light ?? 1).toFixed(3)}${pointer.force.toFixed(3)}${pointer.x.toFixed(3)}`
      if (state !== drawnState && width && height) {
        engine?.draw({ ...f, pointer })
        drawnState = state
      }

      // Under about 40 frames a second for a while: draw less.
      slow += dt
      if (++frames === 45) {
        if (slow / frames > 0.026 && engine && easings < 3) {
          easings++
          engine.drawn = Math.max(4500, Math.floor(engine.drawn * 0.68))
          sharpness = Math.max(1, sharpness * 0.8)
          resize()
        }
        slow = frames = 0
      }
    }
    const start = () => { if (!raf) { last = 0; slow = frames = 0; raf = requestAnimationFrame(loop) } }
    const stop = () => { cancelAnimationFrame(raf); raf = 0 }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const box = canvas.getBoundingClientRect()
      target.x = ((e.clientX - box.left) / box.width) * 2 - 1
      target.y = 1 - ((e.clientY - box.top) / box.height) * 2
      target.force = Math.abs(target.x) <= 1 && Math.abs(target.y) <= 1 ? 1 : 0
    }
    const onLeave = () => { target.force = 0 }
    // Phones take the graphics card away from background tabs, then give it back.
    const onLost = (e: Event) => { e.preventDefault(); engine = null }
    const onRestored = () => { engine = boot(); drawnState = '' }

    const size = new ResizeObserver(resize)
    size.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    seen.observe(canvas)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)

    // Build the shapes one at a time while the page is idle.
    const queue = names.split(',') as ShapeName[]
    let idle = 0
    const later = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 60))
    const cancel = window.cancelIdleCallback ?? window.clearTimeout
    const build = () => {
      const next = queue.shift()
      if (!next) return
      engine?.prepare(next)
      idle = later(build)
    }
    idle = later(build)

    return () => {
      stop()
      cancel(idle)
      size.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      engine?.destroy()
    }
  }, [canvasRef, names])
}
