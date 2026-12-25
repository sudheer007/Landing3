import type { CSSProperties } from 'react'

/** Place in line, for things that load one after another (globals.css reads --i). */
export const order = (i: number) => ({ '--i': i }) as CSSProperties
