import { SEBI_DISCLAIMER } from '@/lib/site'
import { cn } from '@/lib/utils'

/** The SEBI notice required on every page, the pricing cards and under each CTA. */
export function SebiDisclaimer({ className }: { className?: string }) {
  return (
    <p data-testid="sebi-disclaimer" className={cn('text-xs leading-5 text-zinc-500', className)}>
      {SEBI_DISCLAIMER}
    </p>
  )
}
