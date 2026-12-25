/** The story's clock. One beat is most of a screen of scrolling. */
export const BEATS = 16.7

/** When things happen. A pair is a start and an end; four numbers are in, there, leaving, gone. */
export const T = {
  // Your AI sits there. The opening's words leave, and three paid months go by.
  leave: [0.02, 0.4],
  months: [[0.5, 1.1], [1.1, 1.7], [1.7, 2.3]],
  nothing: [2.3, 2.52],
  monthsGone: [2.86, 3.06],
  // It looks up, and gets a job.
  wake: [2.92, 4.0],
  sayJob: [3.24, 3.54, 3.96, 4.12],
  askBox: [4.02, 4.24],
  ask: [[4.28, 4.72]],
  // The cursor leaves the box and lands on its face: it has the job.
  give: [4.8, 5.08],
  // Job one is content. It hears a conversation, and every good line becomes a week.
  hear: [5.12, 5.36],
  talk: [5.38, 7.26],
  cut: [7.32, 8.02],
  postsGone: [8.6, 8.92],
  // Job two is ads. A sentence is typed, and each phrase adds itself to the picture.
  sayNext: [8.92, 9.18, 9.52, 9.68],
  box: [9.52, 9.74],
  type: [[9.72, 10.02], [10.18, 10.46], [10.68, 10.98], [11.22, 11.48]],
  bottle: [9.8, 10.22],
  water: [10.28, 10.72],
  moon: [10.8, 11.26],
  closer: [11.3, 12.24],
  unbox: [11.56, 11.8],
  line: [11.96, 12.3],
  // The finished ad has the screen to itself, then becomes the first of twenty.
  sheet: [12.8, 13.42],
  ring: [13.76, 14.06],
  adsGone: [14.42, 14.72],
  // The months are back, and one of them is different.
  back: [14.6, 14.96],
  april: [15.16, 15.44],
  lift: [15.08, 16.3],
  rowsGone: [16.02, 16.18],
  win: [16.16, 16.52],
} as const

/** The line that fills up as the visitor scrolls: idle, content, ads, paid. */
export const STEPS = [
  { name: 'Idle', at: [0, T.wake[0]] },
  { name: 'Content', at: [T.wake[0], T.postsGone[0]] },
  { name: 'Ads', at: [T.sayNext[0], T.adsGone[0]] },
  { name: 'Paid', at: [T.back[0], T.april[1]] },
] as const

/** Where the menu's links land, and where to go when a hidden link gets the keyboard's focus. */
export const MARKS = { content: 3.7, ads: 9.34 }
export const FOCUS: Record<string, number> = { hero: 0, posts: 8.4, sheet: 14.2, paid: BEATS }

/** The story moves only when motion is welcome and there's room for a full scene. */
export const LIVE_QUERY = '(prefers-reduced-motion: no-preference) and (min-width: 300px) and (min-height: 540px)'
