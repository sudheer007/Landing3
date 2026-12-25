import type { ReactNode } from 'react'

/** The top of a page: a picture beside the words on a wide screen, above them on a phone. */
export function PictureHero({ picture, size: [width, height], title, text, children }: { picture: string; size: [number, number]; title: string; text: string; children: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
      <img
        src={`/film/${picture}.webp`}
        alt=""
        width={width}
        height={height}
        className="relative left-1/2 mt-6 h-auto w-[185%] max-w-none -translate-x-1/2 sm:w-[120%] lg:absolute lg:left-auto lg:right-[-24%] lg:top-1/2 lg:mt-0 lg:h-[96svh] lg:w-auto lg:-translate-y-1/2 lg:translate-x-0"
      />
      <div className="wrap relative -mt-[12%] pb-16 lg:mt-0 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pb-16 lg:pt-28">
        <h1 className="text-balance text-[clamp(44px,6vw,96px)] font-medium leading-[0.97] tracking-[-0.055em] text-ink lg:max-w-[52%]">{title}</h1>
        <p className="mt-6 max-w-[27em] text-xl leading-8 text-soft">{text}</p>
        <div className="mt-8 flex flex-wrap gap-3">{children}</div>
      </div>
    </section>
  )
}
