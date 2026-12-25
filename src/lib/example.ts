/**
 * The made-up client on the homepage: a perfume brand. It shows what the two
 * jobs produce, and the page says it's made up. Never swap in a real brand, a
 * result, or a number that sounds like one.
 */

/** What the first job says. It comes with the conversation below. */
export const ASK = 'Turn this conversation into a month of posts.'

/** The sentence behind the first ad. Each phrase adds one thing to the picture (story/conduct.ts). */
export const PROMPT = ['A glass bottle', ' on black water.', ' The moon behind it.', ' Slowly, closer.'] as const

/** `picture` is a file in public/film/ads. */
export type Ad = { picture: number; line: string }

/** Five reasons to buy, four ads for each. The first is the one that fills the screen. */
export const REASONS: { reason: string; ads: [Ad, Ad, Ad, Ad] }[] = [
  {
    reason: 'Being remembered',
    ads: [
      { picture: 1, line: 'Be remembered.' },
      { picture: 15, line: 'You left. It didn’t.' },
      { picture: 4, line: 'From across the room.' },
      { picture: 5, line: 'One drop. Long story.' },
    ],
  },
  {
    reason: 'Going out',
    ads: [
      { picture: 3, line: 'After dark.' },
      { picture: 17, line: 'Lights off.' },
      { picture: 10, line: 'Travels light.' },
      { picture: 13, line: 'Look up.' },
    ],
  },
  {
    reason: 'First dates',
    ads: [
      { picture: 7, line: 'Closer.' },
      { picture: 18, line: 'Somebody’s looking.' },
      { picture: 14, line: 'Mostly an angel.' },
      { picture: 8, line: 'One spray. Not three.' },
    ],
  },
  {
    reason: 'A good present',
    ads: [
      { picture: 6, line: 'Easier than a ring.' },
      { picture: 11, line: 'One to give. One to keep.' },
      { picture: 9, line: 'Stop asking what they want.' },
      { picture: 12, line: 'Everyone on your list.' },
    ],
  },
  {
    reason: 'It lasts',
    ads: [
      { picture: 2, line: 'Still there at sunrise.' },
      { picture: 16, line: 'Rough night. Still on.' },
      { picture: 19, line: 'Small bottle. Long night.' },
      { picture: 20, line: 'Last to leave.' },
    ],
  },
]

/** The ad the brand keeps: [reason, ad]. */
export const WINNER: [number, number] = [0, 1]

/** One kind of post for each working day. */
export const DAYS = [
  { day: 'Mon', kind: 'Video' },
  { day: 'Tue', kind: 'Carousel' },
  { day: 'Wed', kind: 'Post' },
  { day: 'Thu', kind: 'Story' },
  { day: 'Fri', kind: 'Email' },
] as const

/** What the brand's founder says, a breath at a time. The ones worth keeping each become a week. */
export const TALK: { said: string; keep?: true }[] = [
  { said: 'People think perfume is about smelling good. It isn’t.' },
  { said: 'It’s about being remembered.', keep: true },
  { said: 'You forget what someone wore. You forget what they said.', keep: true },
  { said: 'Then you catch that scent in a lift, ten years later, and they’re standing there.', keep: true },
  { said: 'So never choose one in the shop. Choose it at midnight.', keep: true },
]

/** A week of posts from each kept line, Monday to Friday. */
export const WEEKS: [string, string, string, string, string][] = [
  ['It’s about being remembered.', 'Where to spray. Where not to.', 'Nobody remembers your shoes.', 'Who do you still remember by smell?', 'Why we never say “smells good”'],
  ['You forget what they said.', 'What people forget first', 'You forget what someone wore. You forget what they said.', 'What did you wear last Friday?', 'The last thing you put on'],
  ['Ten years later, in a lift.', 'A lift, in six slides', '…and they’re standing there.', 'Has a smell ever stopped you?', 'A short story about a lift'],
  ['Never choose one in the shop.', 'How to test a perfume', 'Choose it at midnight.', 'What are you wearing right now?', 'Don’t buy it yet'],
]
