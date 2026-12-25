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
    <main className="min-h-screen bg-white text-ink">
      <section className="relative overflow-hidden border-b border-line pt-32 pb-14">
        <div className="container relative mx-auto max-w-3xl px-4 lg:px-8">
          <Link
            href="/learn"
            className="text-sm font-semibold text-brand hover:text-ink"
          >
            Learn
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">{article.h1}</h1>
          <p className="mt-6 text-lg leading-8 text-soft">{intro}</p>
        </div>
      </section>

      <article className="learn-prose container mx-auto max-w-3xl px-4 py-14 lg:px-8">{children}</article>

      <section className="border-t border-line py-16 text-center">
        <div className="container mx-auto max-w-2xl px-4">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Start free. Upgrade when it&apos;s worth it.</h2>
          <div className="mt-6 flex flex-col items-center gap-3">
            <Button asChild size="lg">
              <Link href={learnSignupUrl()} target="_blank" rel="noopener noreferrer">
                Start free
              </Link>
            </Button>
            <Link href="/pricing" className="text-sm text-soft underline-offset-4 hover:text-ink hover:underline">
              See what Pro includes
            </Link>
          </div>
          <SebiDisclaimer className="mx-auto mt-8 max-w-xl text-soft" />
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
