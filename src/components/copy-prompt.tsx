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
    <div className="sheet overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-10 sm:pt-8">
        <h2 className="text-xl font-semibold">Starter prompt</h2>
        <button
          type="button"
          onClick={copy}
          className="btn btn-ink min-h-11 px-5"
        >
          <span aria-live="polite">{status}</span>
        </button>
      </div>
      <pre className="whitespace-pre-wrap break-words px-5 pb-8 pt-6 font-mono text-[15px] leading-7 sm:px-10">{text}</pre>
    </div>
  )
}
