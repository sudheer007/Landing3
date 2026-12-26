'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { CONTACT_EMAIL } from '@/lib/site'

const nav = [
  ['Interactive demo', '/#demo'],
  ['Our approach', '/#approach'],
  ['Graycommit Go', '/#features'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 12)
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  return (
    <header className={`gc-header ${scrolled || open ? 'gc-solid' : ''}`}>
      <div className="gc-wrap gc-head">
        <Link className="gc-logo" href="/" onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt="" width={34} height={34} priority />Graycommit
        </Link>
        <nav id="gc-nav" aria-label="Main" className={open ? 'gc-open' : ''}>
          {nav.map(([label, href]) =>
            <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        <a className="gc-app" href={'mailto:' + CONTACT_EMAIL + '?subject=Equity%20research%20pilot'} onClick={() => setOpen(false)}>
          Discuss a pilot <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 16 16 4M5 4h11v11" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </a>
        <button className="gc-menu" aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-controls="gc-nav" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
    </header>
  )
}
