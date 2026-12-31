import Link from 'next/link'
import Image from 'next/image'
import { telgraf } from '@/app/fonts/fonts'
import { COMPANY_NAME, CONTACT_EMAIL, DELETE_ACCOUNT_URL, INSTAGRAM_URL, YOUTUBE_URL } from '@/lib/site'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { cn } from '@/lib/utils'

const LINKS = {
  Product: [
    { label: 'Features',             href: '/product#features' },
    { label: 'Pricing',              href: '/pricing'       },
    { label: 'FAQ',                  href: '/pricing#faq'   },
    { label: 'Learn',                href: '/learn'         },
  ],
  Legal: [
    { label: 'Privacy Policy',       href: '/privacy'        },
    { label: 'Terms of Service',     href: '/termsofservice' },
    { label: 'Refund Policy',        href: '/refunds'        },
    { label: 'Delete account',       href: DELETE_ACCOUNT_URL },
  ],
  Contact: [
    { label: CONTACT_EMAIL,          href: `mailto:${CONTACT_EMAIL}` },
    { label: 'Instagram',            href: INSTAGRAM_URL },
    { label: 'YouTube',              href: YOUTUBE_URL },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#030507]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">

        {/* Top row */}
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          {/* Brand */}
          <div className="max-w-xs">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <Image src="/logo.png" alt="Graycommit" width={26} height={26} />
              <span className={cn(telgraf.className, 'text-[16px] tracking-tight text-white')}>Graycommit</span>
            </Link>
            <p className="text-sm leading-6 text-zinc-500">
              Graycommit Go: stock research tools for Indian investors.
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {Object.entries(LINKS).map(([group, items]) => (
              <div key={group}>
                <h4 className="font-mono text-[10px] font-semibold tracking-[0.15em] text-zinc-500 uppercase mb-4">{group}</h4>
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-zinc-400 transition hover:text-zinc-200"
                        {...(item.href.startsWith('http') ? { target:'_blank', rel:'noopener noreferrer' } : {})}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar: the SEBI notice is on every page */}
        <div className="mt-14 border-t border-white/[0.06] pt-8 space-y-4">
          <SebiDisclaimer className="max-w-3xl text-zinc-400" />
          <p className="font-mono text-[11px] text-zinc-500">
            © {new Date().getFullYear()} Graycommit. Operated by {COMPANY_NAME}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
