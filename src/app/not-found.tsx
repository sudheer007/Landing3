import Link from 'next/link'
import { LightField } from '@/components/light-field'
import { telgraf } from '@/app/fonts/fonts'
import { cn } from '@/lib/utils'

export default function NotFound() {
  return (
    <main className="relative grid min-h-[90svh] items-end overflow-hidden lg:items-center">
      <LightField shape="orb" />
      <div className="wrap relative pb-14 pt-32 lg:pb-24">
        <p className="text-xl font-semibold text-sky">404</p>
        <h1 className={cn(telgraf.className, 'h2 mt-4 max-w-[36rem]')}>This page doesn’t exist</h1>
        <p className="mt-6 max-w-lg text-lg leading-8 text-soft">The address may be wrong, or the page may have moved.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-warm">Go to the homepage</Link>
          <Link href="/#playbooks" className="btn btn-quiet">See the six jobs</Link>
        </div>
      </div>
    </main>
  )
}
