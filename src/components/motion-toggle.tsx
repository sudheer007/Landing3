'use client'

import { useEffect, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

const KEY = 'gc.motion'

/** Pauses the moving light, here and on later visits. Scrolling still changes the shapes. */
export function MotionToggle({ className }: { className?: string }) {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    try {
      if (window.localStorage.getItem(KEY) === 'off') apply(true)
    } catch { /* storage is blocked: start with motion on */ }
  }, [])

  function apply(next: boolean) {
    setPaused(next)
    document.documentElement.dataset.motion = next ? 'off' : 'on'
  }

  const toggle = () => {
    apply(!paused)
    try { window.localStorage.setItem(KEY, paused ? 'on' : 'off') } catch { /* not kept, still works now */ }
  }

  const Icon = paused ? Play : Pause
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={paused ? 'Play background motion' : 'Pause background motion'}
      className={cn('flex h-11 w-11 items-center justify-center rounded-full border border-line bg-void/50 text-soft transition-colors hover:text-fg motion-reduce:hidden', className)}
    >
      <Icon aria-hidden className="h-4 w-4" />
    </button>
  )
}
