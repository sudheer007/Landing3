import localFont from 'next/font/local'

export const telgraf = localFont({
  src: './Telegraf-UltraBold.otf',
  variable: '--font-telgraf'
})

/* Two of the example ads have their own voice. Both fonts are under the Open Font License. */
export const gloock = localFont({ src: './Gloock.woff2', variable: '--font-gloock', preload: false })
export const shrikhand = localFont({ src: './Shrikhand.woff2', variable: '--font-shrikhand', preload: false })
