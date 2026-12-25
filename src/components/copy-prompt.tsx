'use client'

import { useState } from 'react'

/** A starter prompt with a copy button. */
export function CopyPrompt({ text }: { text: string }) {
  const [status, setStatus] = useState('Copy prompt')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied')
    } catch {
      setStatus('Select the text to copy')
    }
    setTimeout(() => setStatus('Copy prompt'), 2500)
  }

  return (
    <div className="overflow-hidden rounded-lg bg-night text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-5 py-3">
        <h2 className="text-lg font-semibold">Starter prompt</h2>
        <button
          type="button"
          onClick={copy}
          className="min-h-11 rounded-md bg-white px-4 text-sm font-medium text-ink hover:bg-wash focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span aria-live="polite">{status}</span>
        </button>
      </div>
      <pre className="whitespace-pre-wrap break-words p-5 font-mono text-sm leading-6">{text}</pre>
    </div>
  )
}
