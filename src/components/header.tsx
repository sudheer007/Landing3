'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { telgraf } from '@/app/fonts/fonts'
import { APP_SIGNUP_URL, GO_PATH } from '@/lib/site'
import { cn } from '@/lib/utils'

const NAV = [
  { label: 'Playbooks',     href: '/#playbooks' },
  { label: 'Graycommit Go', href: GO_PATH },
  { label: 'Go pricing',    href: '/pricing' },
  { label: 'Learn',         href: '/learn' },
]

/** Pages about Graycommit Go lead to the app; the rest lead to the playbooks. */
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
  return <Link href="/#playbooks" className={className} onClick={onClick}>Choose a playbook</Link>
}

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-line bg-white text-ink"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt="Graycommit" width={28} height={28} priority />
          <span className={cn(telgraf.className, 'text-[17px] tracking-tight text-ink')}>
            Graycommit
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-soft hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Cta className="inline-flex min-h-10 items-center gap-1.5 px-4 rounded-md bg-ink text-sm font-semibold text-white hover:bg-brand" />
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden -mr-2 flex h-11 w-11 items-center justify-center text-ink"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-line bg-white">
          <div className="mx-auto max-w-7xl px-6 py-4 space-y-1">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-wash"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="border-t border-line pt-3 pb-1">
              <Cta className="flex min-h-11 items-center justify-center gap-2 px-4 rounded-md bg-ink text-sm font-semibold text-white hover:bg-brand" onClick={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
