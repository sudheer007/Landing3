import type { CSSProperties } from 'react'
import { order } from '@/components/order'
import { Reveal } from '@/components/reveal'
import { telgraf } from '@/app/fonts/fonts'
import type { Playbook } from '@/lib/playbooks'
import { cn } from '@/lib/utils'

/*
 * The four levels: each hands more of the hours to the AI. `yours` (out of 12
 * blocks) and `coins` illustrate the idea. They aren't data, and the page says
 * so: never turn them into hours or amounts.
 */
const LEVELS = [
  {
    title: 'Sell one result',
    text: 'You run the chat, check the work and send it.',
    paid: 'Paid for the job',
    yours: 9, coins: 1, look: 'bg-[#111c66] text-fg',
  },
  {
    title: 'Sell it again',
    text: 'Same job, next client. Your prompt, checklist and template are already made.',
    paid: 'Paid for each job, in fewer hours',
    yours: 5, coins: 2, look: 'bg-ultra text-fg',
  },
  {
    title: 'Sell it every month',
    text: 'An agent or a scheduled task prepares the draft, if your plan has one. You check it before it goes out.',
    paid: 'Paid every month',
    yours: 2, coins: 4, look: 'bg-[#3d9bff] text-ink',
  },
  {
    title: 'Sell the kit',
    text: 'Package your prompts, templates and checklists once, and let customers do the job themselves.',
    paid: 'Paid by each customer',
    yours: 1, coins: 8, look: 'bg-gradient-to-br from-peach to-coral text-ink',
  },
]

function Hours({ yours, coins }: { yours: number; coins: number }) {
  return (
    <div aria-hidden className="mt-8 lg:mt-0">
      <Reveal each className="grid grid-cols-12 gap-1.5">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} style={order(i * 0.6)} className={cn('h-9 rounded-md sm:h-12', i < yours ? 'bg-current' : 'border border-current')} />
        ))}
      </Reveal>
      <div className="mt-2 flex justify-between text-[15px] font-medium">
        <span>Your hours</span>
        <span>AI’s hours</span>
      </div>
      <Reveal each className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: coins }, (_, i) => (
          <span key={i} style={order(7 + i)} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-peach text-lg font-bold text-ink">$</span>
        ))}
      </Reveal>
    </div>
  )
}

/** The homepage stack: each card slides over the last and stays (`.level` in globals.css). */
export function LevelStack({ playbook }: { playbook: Playbook }) {
  const { again, monthly, kit } = playbook.growth
  const examples = [playbook.steps[playbook.steps.length - 1], again, monthly, kit]
  return (
    <>
      <ol className="space-y-5">
        {LEVELS.map((l, i) => (
          <li
            key={l.title}
            style={{ '--top': `${88 + i * 26}px` } as CSSProperties}
            className={cn('level rounded-[32px] p-6 shadow-[0_-20px_60px_-20px_rgba(5,7,26,0.8)] sm:p-10 lg:grid lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:p-14', l.look)}
          >
            <div>
              <p className="text-lg font-semibold">Level {i + 1}</p>
              <h3 className={cn(telgraf.className, 'mt-2 text-[clamp(30px,4.4vw,60px)] leading-[1.02] tracking-[-0.03em]')}>{l.title}</h3>
              <p className="mt-4 max-w-lg text-lg leading-8">{l.text}</p>
              <p className="mt-5 max-w-lg leading-7">
                <span className="font-semibold">With a {playbook.short.toLowerCase()}:</span> {examples[i]}
              </p>
            </div>
            <div className="lg:self-center">
              <Hours yours={l.yours} coins={l.coins} />
              <p className="mt-3 text-lg font-semibold">{l.paid}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-[15px] text-soft">The blocks and coins show the idea. They aren’t a forecast of hours or income.</p>
    </>
  )
}

/** Levels two to four for one job, climbing left to right. */
export function LevelSteps({ playbook }: { playbook: Playbook }) {
  const { again, monthly, kit } = playbook.growth
  const rise = ['', 'lg:mb-14', 'lg:mb-28']
  return (
    <Reveal as="ol" each className="grid gap-4 lg:grid-cols-3 lg:items-end">
      {[again, monthly, kit].map((text, i) => {
        const { title, paid, look } = LEVELS[i + 1]
        return (
          <li key={title} style={order(i * 2)} className={cn('flex flex-col rounded-[28px] p-6 sm:p-8', look, rise[i])}>
            <h3 className={cn(telgraf.className, 'text-[clamp(26px,2.4vw,34px)] leading-[1.05] tracking-[-0.02em]')}>{title}</h3>
            <p className="mt-4 text-lg leading-8">{text}</p>
            <p className="mt-auto pt-8 font-semibold">{paid}</p>
          </li>
        )
      })}
    </Reveal>
  )
}
