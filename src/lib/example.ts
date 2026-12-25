/**
 * The made-up client on the homepage: a company that sells one blue pen. It
 * shows what the two jobs produce, and the page says it's an example. Never
 * swap in a real brand, a result or a number that sounds like one.
 */

export type Ad = {
  line: string
  /** Where the pen lies on the small version: middle x and y, width (all % of the tile) and angle. */
  pen: [x: number, y: number, width: number, angle: number]
  /** Where the words sit. */
  at?: 'top' | 'bottom' | 'middle'
}

/** Five reasons to buy the pen, four ads for each. The first of each is the full-screen one. */
export const REASONS: { id: 'office' | 'exam' | 'sign' | 'battery' | 'gift'; reason: string; ads: Ad[] }[] = [
  {
    id: 'office',
    reason: 'Worth stealing',
    ads: [
      { line: 'Somebody at work is going to steal this.', pen: [58, 84, 84, 180] },
      { line: 'Lost: one blue pen. Reward: another blue pen.', pen: [50, 20, 70, 172], at: 'bottom' },
      { line: 'Lend it once. Say goodbye first.', pen: [92, 78, 110, 180] },
      { line: 'Write your name on it. With it.', pen: [74, 74, 80, -62] },
    ],
  },
  {
    id: 'exam',
    reason: 'Keeps going',
    ads: [
      { line: '2 a.m. Exam at nine. Still writing.', pen: [70, 76, 72, -50] },
      { line: 'Chapter one. Chapter nine. Same pen.', pen: [50, 16, 120, 180], at: 'bottom' },
      { line: 'Runs on coffee and panic.', pen: [50, 79, 104, -14] },
      { line: 'Your hand will stop first.', pen: [67, 80, 84, -38] },
    ],
  },
  {
    id: 'sign',
    reason: 'Big moments',
    ads: [
      { line: 'Don’t sign for your first home with the bank’s pen.', pen: [74, 87, 62, -48] },
      { line: 'Forty pages of contract. One good line.', pen: [50, 86, 86, 180] },
      { line: 'Say yes in ink.', pen: [50, 72, 90, -36] },
      { line: 'You only sign the register once. Hopefully.', pen: [50, 14, 96, 180], at: 'bottom' },
    ],
  },
  {
    id: 'battery',
    reason: 'Nothing to charge',
    ads: [
      { line: '0% battery. Works perfectly.', pen: [72, 84, 72, -30] },
      { line: 'No updates. No passcode. No notifications.', pen: [50, 88, 120, 180] },
      { line: 'Compatible with every napkin.', pen: [66, 74, 86, -42] },
      { line: 'The last thing you own without a charger.', pen: [50, 16, 88, 188], at: 'bottom' },
    ],
  },
  {
    id: 'gift',
    reason: 'An easy gift',
    ads: [
      { line: 'For the person who said “don’t get me anything.”', pen: [50, 94, 96, 180] },
      { line: 'Better than socks.', pen: [50, 70, 120, -30] },
      { line: 'Small box. Big handwriting.', pen: [50, 16, 84, 180], at: 'bottom' },
      { line: 'They’ll thank you in writing.', pen: [56, 86, 96, 166] },
    ],
  },
]

/** The ad that wins the test: [reason, ad]. */
export const WINNER: [number, number] = [3, 2]

/** One kind of post for each working day. */
export const DAYS = [
  { day: 'Mon', kind: 'Video' },
  { day: 'Tue', kind: 'Carousel' },
  { day: 'Wed', kind: 'Post' },
  { day: 'Thu', kind: 'Story' },
  { day: 'Fri', kind: 'Email' },
] as const

/** What the pen's founder said, the line worth keeping, and the week of posts it became. */
export const WEEKS: { said: [before: string, keep: string, after: string]; posts: [string, string, string, string, string] }[] = [
  {
    said: ['Why only blue? Because ', 'black hides on a printed page.', ' Blue says somebody was here.'],
    posts: ['Why we only make it in blue', 'Original or copy? How to tell', 'We argued about black for a year', 'The blues we said no to', 'A letter about one colour'],
  },
  {
    said: ['Honestly, ', 'everybody presses too hard.', ' Let the ball do the work.'],
    posts: ['You’re pressing too hard', 'How to hold a pen for three hours', 'Your hand hurts. Blame the grip.', 'Our tester writes with her left', 'The one-minute grip fix'],
  },
  {
    said: ['My grandmother kept every letter. ', 'Nobody keeps a text message.', ''],
    posts: ['My grandmother’s pen', 'A drawer full of letters', 'Nobody keeps a text message', 'What she wrote on birthdays', 'Who should you write to?'],
  },
  {
    said: ['We spent months on the click. ', 'It’s the only part you hear.', ''],
    posts: ['How the click got its sound', 'What’s inside a pen', 'The version we threw away', 'A morning at the workshop', 'Ask me anything about pens'],
  },
]
