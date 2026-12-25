import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { telgraf } from '@/app/fonts/fonts'
import { learnArticle, learnSignupUrl } from '@/lib/learn'
import { cn } from '@/lib/utils'

/** Shared layout for a /learn/<slug> page: title, intro, body, sign-up CTA and the SEBI notice. */
export function LearnArticlePage({
  slug,
  intro,
  children,
}: {
  slug: string
  intro: React.ReactNode
  children: React.ReactNode
}) {
  const article = learnArticle(slug)
  return (
    <main>
      <header className="mx-auto max-w-3xl px-5 pb-12 pt-28 sm:px-8 lg:pt-40">
        <Link href="/learn" className="group inline-flex min-h-11 items-center gap-2 text-soft transition-colors hover:text-fg">
          <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Learn
        </Link>
        <h1 className={cn(telgraf.className, 'mt-3 text-[clamp(38px,6vw,72px)] leading-[0.98] tracking-[-0.045em] text-balance text-ink')}>{article.h1}</h1>
        <p className="mt-6 text-lg leading-8 text-fg sm:text-xl sm:leading-9">{intro}</p>
      </header>

      <article className="learn-prose mx-auto max-w-3xl border-t border-line px-5 py-12 sm:px-8">{children}</article>

      <section className="mx-auto max-w-3xl px-5 pb-24 pt-8 sm:px-8 lg:pb-36">
        <h2 className={cn(telgraf.className, 'text-[clamp(30px,3.8vw,48px)] leading-none tracking-[-0.045em] text-balance text-ink')}>Start free. Upgrade when it’s worth it.</h2>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={learnSignupUrl()} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
            Start free
            <ArrowUpRight aria-hidden className="h-4 w-4" />
          </Link>
          <Link href="/pricing" className="btn btn-line">See what Pro includes</Link>
        </div>
        <SebiDisclaimer className="mt-6 max-w-xl text-soft" />
      </section>
    </main>
  )
}

/** External link to a public source (NSE, BSE). */
export function Source({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
