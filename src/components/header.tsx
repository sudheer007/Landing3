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
  { label: 'Paid jobs',     href: '/#playbooks' },
  { label: 'How it grows',  href: '/#levels' },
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
  return <Link href={offer} className={className} onClick={onClick}>Write your first offer</Link>
}

export function Header() {
  const [open, setOpen] = useState(false)

  // Tells the script in layout.tsx that the page is alive.
  useEffect(() => { document.documentElement.dataset.ready = '' }, [])

  return (
    <header data-open={open || undefined} className="site-header fixed inset-x-0 top-0 z-50 text-fg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt="" width={28} height={28} priority />
          <span className={cn(telgraf.className, 'text-[17px] tracking-tight text-fg')}>
            Graycommit
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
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
        <div className="hidden lg:flex items-center gap-3">
          <Cta className="btn btn-warm min-h-10 px-5 text-[15px]" />
        </div>

        {/* Mobile toggle */}
        <button
          className="lg:hidden -mr-2 flex h-11 w-11 items-center justify-center text-fg"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-line bg-void lg:hidden">
          <div className="mx-auto max-w-7xl space-y-1 px-5 py-4 sm:px-8">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="block rounded-2xl px-3 py-3 text-lg font-medium text-fg hover:bg-panel"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="border-t border-line pt-3 pb-1">
              <Cta className="btn btn-warm w-full" onClick={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
      <div aria-hidden className="page-progress absolute inset-x-0 -bottom-px hidden lg:block h-0.5 origin-left scale-x-0 bg-gradient-to-r from-logo via-sky to-peach" />
    </header>
  )
}
