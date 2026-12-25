import Link from 'next/link'
import Image from 'next/image'
import { telgraf } from '@/app/fonts/fonts'
import { COMPANY_NAME, CONTACT_EMAIL, DELETE_ACCOUNT_URL, GO_PATH, INSTAGRAM_URL, YOUTUBE_URL } from '@/lib/site'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { cn } from '@/lib/utils'

const LINKS = {
  Explore: [
    { label: 'Put your AI to work',  href: '/#start'        },
    { label: 'Make content with AI', href: '/playbooks/recordings-to-content' },
    { label: 'Make ads with AI',     href: '/playbooks/brand-campaigns' },
    { label: 'Write a message',      href: '/#offer'        },
    { label: 'Graycommit Go',        href: GO_PATH          },
    { label: 'Go pricing',           href: '/pricing'       },
    { label: 'Go FAQ',               href: '/pricing#faq'   },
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
    <footer>
      <div className="wrap py-16">

        {/* Top row */}
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          {/* Brand */}
          <div className="max-w-xs">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <Image src="/logo.png" alt="" width={26} height={26} />
              <span className={cn(telgraf.className, 'text-[16px] tracking-tight text-fg')}>Graycommit</span>
            </Link>
            <p className="text-sm leading-6 text-soft">
              Jobs for the AI you already pay for: content first, then ads. Makers of Graycommit Go.
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {Object.entries(LINKS).map(([group, items]) => (
              <div key={group}>
                <h2 className="text-sm font-semibold mb-4">{group}</h2>
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-soft transition-colors hover:text-fg"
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
        <div className="mt-14 border-t border-line pt-8 space-y-4">
          <SebiDisclaimer className="max-w-3xl text-soft" />
          <p className="text-[13px] text-soft">
            © {new Date().getFullYear()} Graycommit. Operated by {COMPANY_NAME}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
