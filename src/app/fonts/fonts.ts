import localFont from 'next/font/local'

/** Only for the name beside the logo. */
export const telgraf = localFont({
  src: './Telegraf-UltraBold.otf',
  variable: '--font-telgraf'
})

/** The example ads speak in this one, and nothing else does. Under the Open Font License. */
export const gloock = localFont({ src: './Gloock.woff2', variable: '--font-gloock' })
