/**
 * Where a shape sits, so the light never fights the words. `x` and `y` run
 * from -1 to 1 across the canvas (y up) and `radius` is in CSS pixels.
 */
export type View = { x: number; y: number; radius: number; light: number }

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/** There's room beside the words on wide screens, and on phones held sideways. */
export const hasSide = (w: number, h: number) => w >= 1024 || w > h * 1.3

/** Right of a column of words `column` pixels wide, inside the page's `.wrap`. */
export function beside(w: number, h: number, column: number, big = false): View {
  const radius = big ? Math.min(w * 0.28, h * 0.45) : Math.min(w * 0.205, h * 0.34)
  const words = Math.max(32, (w - 1280) / 2 + 32) + column
  const clear = (words + radius * (big ? 1 : 1.1) - w / 2) / (w / 2)
  return { x: Math.max(big ? 0.46 : 0.42, clear), y: 0.02, radius, light: 1 }
}

/** Above the words, which start `words` pixels from the top. Dimmer when they have to overlap. */
export function above(w: number, h: number, words: number, big = false): View {
  const radius = big ? Math.min(w * 0.48, h * 0.215) : Math.min(w * 0.36, h * 0.155)
  const top = big ? 44 : 96
  const centre = Math.max(top + radius, (top + words) / 2)
  const overlap = clamp((centre + radius - words) / (2 * radius), 0, 1)
  return {
    x: big ? 0.12 : 0,
    y: 1 - (2 * centre) / h,
    radius,
    light: 1 - clamp((overlap - 0.25) * 1.6, 0, 0.55),
  }
}
