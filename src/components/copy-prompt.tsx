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
    <div className="overflow-hidden rounded-[28px] border border-line bg-deep">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-8">
        <h2 className="text-xl font-semibold">Starter prompt</h2>
        <button
          type="button"
          onClick={copy}
          className="btn btn-quiet min-h-11 px-5"
        >
          <span aria-live="polite">{status}</span>
        </button>
      </div>
      <pre className="whitespace-pre-wrap break-words px-5 py-6 font-mono text-[15px] leading-7 text-soft sm:px-8">{text}</pre>
    </div>
  )
}
