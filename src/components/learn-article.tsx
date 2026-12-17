import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { learnArticle, learnSignupUrl } from '@/lib/learn'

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
    <main className="min-h-screen bg-[#05070b] text-white">
      <section className="relative overflow-hidden border-b border-white/10 pt-32 pb-14">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(16,185,129,0.12),transparent_30%),radial-gradient(circle_at_80%_15%,rgba(34,211,238,0.10),transparent_28%)]" />
        <div className="container relative mx-auto max-w-3xl px-4 lg:px-8">
          <Link
            href="/learn"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-300 hover:text-emerald-200"
          >
            Learn
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">{article.h1}</h1>
          <p className="mt-6 text-lg leading-8 text-slate-300">{intro}</p>
        </div>
      </section>

      <article className="learn-prose container mx-auto max-w-3xl px-4 py-14 lg:px-8">{children}</article>

      <section className="border-t border-white/10 py-16 text-center">
        <div className="container mx-auto max-w-2xl px-4">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Start free. Upgrade when it&apos;s worth it.</h2>
          <div className="mt-6 flex flex-col items-center gap-3">
            <Button asChild size="lg">
              <Link href={learnSignupUrl(slug)} target="_blank" rel="noopener noreferrer">
                Start free
              </Link>
            </Button>
            <Link href="/pricing" className="text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline">
              See what Pro includes
            </Link>
          </div>
          <SebiDisclaimer className="mx-auto mt-8 max-w-xl text-slate-400" />
        </div>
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
