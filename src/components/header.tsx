'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { telgraf } from '@/app/fonts/fonts'
import { APP_SIGNUP_URL, GO_PATH } from '@/lib/site'
import { cn } from '@/lib/utils'

const NAV = [
  { label: 'Ads',           href: '/#ads' },
  { label: 'Content',       href: '/#content' },
  { label: 'Graycommit Go', href: GO_PATH },
  { label: 'Go pricing',    href: '/pricing' },
  { label: 'Learn',         href: '/learn' },
]

/** Pages about Graycommit Go lead to the app; the rest lead to the offer builder. */
const GO_PAGES = [GO_PATH, '/pricing', '/learn']

function Cta({ className, onClick }: { className: string; onClick?: () => void }) {
  const path = usePathname()
  if (GO_PAGES.some((p) => path === p || path.startsWith(`${p}/`))) {
    return (
      <Link href={APP_SIGNUP_URL} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
        Start free
        <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
      </Link>
    )
  }
  // Each playbook page has its own offer builder.
  const offer = path.startsWith('/playbooks/') ? '#offer' : '/#offer'
  return <Link href={offer} className={className} onClick={onClick}>Write your first message</Link>
}

const cta = 'btn btn-ink'

/** A black capsule that floats over every page. */
export function Header() {
  const [open, setOpen] = useState(false)

  // Tells the script in layout.tsx that the page is alive.
  useEffect(() => { document.documentElement.dataset.ready = '' }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 pointer-events-none">
      <div className={cn('pointer-events-auto mx-auto max-w-[1320px] overflow-hidden bg-black/70 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] backdrop-blur-xl', open ? 'rounded-[28px] bg-black/95' : 'rounded-full')}>
        <div className="flex h-14 items-center justify-between pl-4 pr-2">

          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-full" onClick={() => setOpen(false)}>
            <Image src="/logo.png" alt="" width={28} height={28} priority />
            <span className={cn(telgraf.className, 'text-[17px] tracking-tight text-fg')}>
              Graycommit
            </span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-full px-3.5 py-2 text-[15px] font-medium text-soft transition-colors hover:text-fg"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden lg:block">
            <Cta className={cn(cta, 'min-h-10 px-5 text-[15px]')} />
          </div>

          {/* Mobile toggle */}
          <button
            className="flex h-11 w-11 items-center justify-center rounded-full text-fg lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <nav aria-label="Main" className="max-h-[calc(100svh-6rem)] space-y-1 overflow-y-auto px-2 pb-3 lg:hidden">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="block rounded-2xl px-3 py-3 text-xl font-medium text-fg hover:bg-panel"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="px-1 pt-3">
              <Cta className={cn(cta, 'w-full')} onClick={() => setOpen(false)} />
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
