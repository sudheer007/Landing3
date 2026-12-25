/** The story's clock. One beat is most of a screen of scrolling. */
export const BEATS = 11.7

/** When things happen. A pair is a start and an end; four numbers are in, there, leaving, gone. */
export const T = {
  // The lights go down on the opening.
  dark: [0.1, 0.62],
  sayAd: [0.6, 0.9, 1.3, 1.5],
  // A sentence is typed in the box, and each phrase adds itself to the picture.
  box: [1.3, 1.52],
  type: [[1.5, 1.82], [2.02, 2.32], [2.58, 2.92], [3.2, 3.48]],
  bottle: [1.6, 2.05],
  water: [2.12, 2.62],
  moon: [2.7, 3.24],
  closer: [3.3, 4.3],
  unbox: [3.56, 3.8],
  // The finished ad has the screen to itself, then becomes the first of twenty.
  line: [4.0, 4.36],
  sheet: [4.95, 5.6],
  ring: [6.0, 6.3],
  putAway: [6.8, 7.15],
  sayTalk: [7.12, 7.42, 7.82, 8.02],
  // Somebody talks, and it's recorded.
  record: [7.84, 8.06],
  talk: [8.0, 10.2],
  // The tape is cut, and every good line becomes a week.
  cut: [10.28, 10.98],
} as const

/** Where the menu's links land, and where to go when a hidden link gets the keyboard's focus. */
export const MARKS = { ads: 1.1, content: 7.6 }
export const FOCUS: Record<string, number> = { hero: 0, sheet: 6.5, posts: BEATS }

/** The story moves only when motion is welcome and there's room for a full scene. */
export const LIVE_QUERY = '(prefers-reduced-motion: no-preference) and (min-width: 300px) and (min-height: 540px)'
