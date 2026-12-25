/** The story's clock. One beat is most of a screen of scrolling. */
export const BEATS = 12.6

/** When things happen. Each pair is a start and an end. */
export const T = {
  // The pen sweeps in the first ad, inches away, then runs for it.
  toOffice: [0.46, 0.98],
  steal: [1.5, 2.06],
  // It comes back pulling the night down like a blind.
  toExam: [2.16, 2.68],
  write: [2.86, 3.84],
  // It sweeps round like the hand of a clock.
  toSign: [4.04, 4.62],
  sign: [4.84, 5.42],
  // It lifts the lime up from below, then the battery runs down to nothing.
  toBattery: [5.74, 6.26],
  drain: [6.56, 7.12],
  // Wrapping paper closes, ribbons cross, and the pen is the bow.
  wrap: [7.28, 7.56],
  ribbon: [7.54, 7.74],
  // The present opens on the wall of twenty.
  open: [8.2, 8.78],
  ring: [8.96, 9.22],
  // One good line at a time becomes a week of posts.
  weeks: [9.52, 12.1],
} as const

/** Where the menu's links land, and where to go when a hidden link gets the keyboard's focus. */
export const MARKS = { ads: 1.3, content: 9.5 }
export const FOCUS: Record<string, number> = { hero: 0, ads: 9.24, posts: BEATS }

/** The story moves only when motion is welcome and there's room for a full scene. */
export const LIVE_QUERY = '(prefers-reduced-motion: no-preference) and (min-width: 300px) and (min-height: 540px)'
