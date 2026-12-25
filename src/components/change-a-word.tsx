'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { gloock } from '@/app/fonts/fonts'
import { CHOOSE_BUYER, LIGHTS, THINGS, VIEWS, pictureOf } from '@/lib/scenes'
import { cn } from '@/lib/utils'

type Choice = { thing: number; light: number; view: number }
const COUNTS: Choice = { thing: THINGS.length, light: LIGHTS.length, view: VIEWS.length }
const srcOf = ({ thing, light, view }: Choice) => `/film/${pictureOf(THINGS[thing].id, LIGHTS[light].id, VIEWS[view].id)}`

function Word({ onPress, children }: { onPress: () => void; children: string }) {
  return <button type="button" className="blank" onClick={onPress} aria-label={`${children.replace(/\.$/, '')}. Change this.`}>{children}</button>
}

/** The visitor's own go: press a word in the sentence and the ad above it changes. */
export function ChangeAWord() {
  const [choice, setChoice] = useState<Choice>({ thing: 2, light: 1, view: 1 })
  /** The last picture and the new one coming up over it. */
  const [prints, setPrints] = useState([srcOf(choice)])
  const latest = useRef(0)

  const change = (word: keyof Choice) => show({ ...choice, [word]: (choice[word] + 1) % COUNTS[word] })
  /** Three new words at once: any but the ones there now. */
  const shuffle = () => {
    const other = (word: keyof Choice) => (choice[word] + 1 + Math.floor(Math.random() * (COUNTS[word] - 1))) % COUNTS[word]
    show({ thing: other('thing'), light: other('light'), view: other('view') })
  }

  function show(next: Choice) {
    setChoice(next)
    const src = srcOf(next)
    const turn = ++latest.current
    const img = new Image()
    img.src = src
    img.decode().catch(() => {}).then(() => {
      if (turn === latest.current) setPrints((old) => [...old.filter((o) => o !== src).slice(-1), src])
    })
  }

  const thing = THINGS[choice.thing]
  const line = thing.lines[LIGHTS[choice.light].id]

  return (
    <div className="turn">
      <div className="turn-set">
        {prints.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- already the right size and format
          <img key={src} src={src} alt="" width={1120} height={700} loading="lazy" decoding="async" className={cn('turn-print', i > 0 && 'turn-new')} />
        ))}
        <p key={line} aria-hidden className={cn('turn-line', gloock.className)}>{line}</p>
      </div>
      <div className="box typing turn-box">
        <p>
          <Word onPress={() => change('thing')}>{thing.words}</Word> on black water. <Word onPress={() => change('light')}>{LIGHTS[choice.light].words}</Word> behind it. <Word onPress={() => change('view')}>{VIEWS[choice.view].words}</Word>
        </p>
        <button type="button" onClick={shuffle} aria-label="Change all three words" className="send"><RefreshCw key={srcOf(choice)} aria-hidden strokeWidth={2.2} className="turn-again" /></button>
      </div>
      <p className="turn-client">
        <span role="status">That’s an ad for {thing.client}<span className="sr-only">: “{line}”</span>.</span>{' '}
        <Link href="#offer" onClick={() => window.dispatchEvent(new CustomEvent(CHOOSE_BUYER, { detail: thing.buyer }))} className="group">
          Write to {thing.client}
          <ArrowRight aria-hidden className="ml-1.5 inline h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </p>
    </div>
  )
}
