'use client'

import { cn } from '@/lib/utils'

const TICKERS = [
  { t: 'NVDA',  p: '142.80', c: '+4.8%', up: true  },
  { t: 'AVGO',  p: '218.40', c: '+3.2%', up: true  },
  { t: 'MSFT',  p: '498.12', c: '+1.6%', up: true  },
  { t: 'AAPL',  p: '271.05', c: '-0.4%', up: false },
  { t: 'META',  p: '612.05', c: '-1.2%', up: false },
  { t: 'GOOGL', p: '198.66', c: '+2.1%', up: true  },
  { t: 'AMZN',  p: '231.90', c: '+0.9%', up: true  },
  { t: 'TSLA',  p: '284.30', c: '-2.1%', up: false },
  { t: 'CRWD',  p: '412.55', c: '+2.7%', up: true  },
  { t: 'PLTR',  p: '98.14',  c: '+5.3%', up: true  },
  { t: 'AMD',   p: '178.22', c: '-0.8%', up: false },
  { t: 'NFLX',  p: '912.40', c: '+1.3%', up: true  },
]

export function TickerTape() {
  const items = [...TICKERS, ...TICKERS]

  return (
    <div className="relative overflow-hidden border-y border-white/[0.06] bg-white/[0.015] py-3.5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#030507] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#030507] to-transparent" />
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap hover:[animation-play-state:paused]">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 font-mono text-xs">
            <span className="font-semibold text-zinc-300">{item.t}</span>
            <span className="text-zinc-600">${item.p}</span>
            <span className={cn(item.up ? 'text-emerald-400' : 'text-red-400')}>{item.c}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
