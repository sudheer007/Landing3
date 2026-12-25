'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, Copy } from 'lucide-react'
import { Pick } from '@/components/blanks'
import { order } from '@/components/order'
import { AIS } from '@/lib/ais'
import { PLAYBOOKS } from '@/lib/playbooks'

/**
 * The first job, ready to paste into the AI the visitor already pays for.
 * Nothing is sent anywhere: it's copied, and they paste it themselves.
 */
export function Launcher() {
  const [ai, setAi] = useState(AIS[0].id)
  const [slug, setSlug] = useState(PLAYBOOKS[0].slug)
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no')
  const mine = AIS.find((a) => a.id === ai) ?? AIS[0]
  const job = PLAYBOOKS.find((p) => p.slug === slug) ?? PLAYBOOKS[0]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(job.prompt)
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
    window.setTimeout(() => setCopied('no'), 2500)
  }

  return (
    <div role="group" aria-label="Put your AI to work">
      <p className="max-w-[15em] text-[clamp(36px,6.4vw,96px)] font-medium leading-[1.16] tracking-[-0.055em] text-ink">
        I pay for{' '}
        <Pick label="The AI you pay for" value={ai} onChange={setAi} options={AIS.map((a) => ({ value: a.id, label: a.name }))} />
        . Its first job is{' '}
        <span className="whitespace-nowrap"><Pick label="Its first job" value={slug} onChange={setSlug} options={PLAYBOOKS.map((p) => ({ value: p.slug, label: p.short.toLowerCase() }))} />.</span>
      </p>

      <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[1.32fr_1fr] lg:gap-20">
        <div className="box flex flex-col px-5 pb-6 pt-5 sm:px-10 sm:pb-9 sm:pt-8">
          <div className="flex items-center gap-2.5 text-[15px] text-soft">
            <Image src="/logo.png" alt="" width={22} height={22} />
            Graycommit
            <h3 className="ml-auto font-medium text-ink">{job.short === 'Content' ? 'Job one' : 'Job two'}: {job.short.toLowerCase()}</h3>
          </div>
          <div key={slug} role="region" aria-label="The prompt" tabIndex={0} className="prompt mt-6 h-[300px] overflow-y-auto text-[17px] leading-8 sm:h-[340px] sm:text-lg">
            {job.prompt.split('\n').map((line, i) => <p key={i} className="settle min-h-[1em]" style={order(i)}>{line}</p>)}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={copy} className="btn btn-ink max-sm:w-full">
              {copied === 'yes' ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
              <span aria-live="polite">{copied === 'yes' ? 'Copied. Now paste it.' : copied === 'failed' ? 'Select the text to copy' : 'Copy the job'}</span>
            </button>
            {mine.href && (
              <a href={mine.href} target="_blank" rel="noopener noreferrer" className="btn btn-line max-sm:w-full">
                Open {mine.name}
                <ArrowUpRight aria-hidden className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <ol className="space-y-8 lg:pt-2">
          {[
            ['Copy the job.', 'It’s plain text, so it works in any AI chat.'],
            [`Paste it into ${mine.href ? mine.name : 'your AI'}.`, job.start.add],
            ['Check it, then sell it.', job.start.check],
          ].map(([title, text], i) => (
            <li key={i} className="grid grid-cols-[2.4rem_1fr] sm:grid-cols-[3.4rem_1fr]">
              <span aria-hidden className="text-[40px] font-medium leading-none tracking-[-0.06em] text-ink sm:text-[52px]">{i + 1}</span>
              <span>
                <strong className="h3 block font-medium">{title}</strong>
                <span key={slug} className="settle mt-1.5 block max-w-md text-lg leading-8 text-soft">{text}</span>
              </span>
            </li>
          ))}
          <li className="list-none">
            <Link href={`/playbooks/${job.slug}`} className="btn btn-line group">
              Every step for {job.short.toLowerCase()}
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        </ol>
      </div>
      <p className="mt-10 max-w-3xl text-[15px] leading-6 text-soft">
        You use your own account, and we never see it. Graycommit isn’t connected to OpenAI, Anthropic or Google.
      </p>
    </div>
  )
}
