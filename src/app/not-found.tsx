import Link from 'next/link'
import { PenPicture } from '@/components/story/tiles'
import { telgraf } from '@/app/fonts/fonts'
import { cn } from '@/lib/utils'

export default function NotFound() {
  return (
    <main className="relative flex min-h-[94svh] flex-col justify-between gap-12 overflow-hidden bg-[#ffd40a] pb-12 pt-28 text-night lg:pt-36">
      <div className="wrap">
        <h1 className={cn(telgraf.className, 'max-w-[7em] text-[clamp(52px,11.4vw,176px)] leading-[0.9] tracking-[-0.055em]')}>Somebody stole this page.</h1>
      </div>
      {/* The pen, making its way out. */}
      <PenPicture className="w-[84%] translate-x-[46%] -scale-x-100 drop-shadow-[-6px_14px_10px_rgb(13_15_36/0.34)] sm:w-[56%] sm:translate-x-[112%]" />
      <div className="wrap">
        <p className="max-w-md text-xl font-medium leading-8">Error 404. Or the address is wrong, or the page has moved.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/" className="btn bg-night text-white hover:bg-white hover:text-night">Go to the homepage</Link>
          <Link href="/#jobs" className="btn text-night shadow-[inset_0_0_0_2px_#0b0b14] hover:bg-night hover:text-white">See the two jobs</Link>
        </div>
      </div>
    </main>
  )
}
