/**
 * "Change a word": a sentence with three words to change, and a picture ready
 * for each of the 24 ways it can read (public/film/game). The three clients
 * are made up.
 */
export type Light = 'full' | 'crescent' | 'ring' | 'low'

export const THINGS = [
  {
    id: 'bottle',
    words: 'A glass bottle',
    client: 'a perfume brand',
    /** Which buyer to choose in the offer builder. */
    buyer: 'an online shop',
    lines: { full: 'Be remembered.', crescent: 'After dark.', ring: 'Easier than a ring.', low: 'Still there at sunrise.' },
  },
  {
    id: 'kettlebell',
    words: 'An iron kettlebell',
    client: 'a gym',
    buyer: 'a gym or studio',
    lines: { full: 'Nobody sees this part.', crescent: 'Not done yet.', ring: 'One more round.', low: 'First one in.' },
  },
  {
    id: 'cup',
    words: 'A cup of coffee',
    client: 'a café',
    buyer: 'a café',
    lines: { full: 'Open late.', crescent: 'Half awake.', ring: 'Leave a ring.', low: 'Up before the sun.' },
  },
] as const satisfies readonly { id: string; words: string; client: string; buyer: string; lines: Record<Light, string> }[]

export const LIGHTS = [
  { id: 'full', words: 'A full moon' },
  { id: 'crescent', words: 'A crescent moon' },
  { id: 'ring', words: 'A ring of light' },
  { id: 'low', words: 'A sinking moon' },
] as const satisfies readonly { id: Light; words: string }[]

export const VIEWS = [
  { id: 'far', words: 'From a distance.' },
  { id: 'near', words: 'Up close.' },
] as const

export const pictureOf = (thing: string, light: Light, view: string) => `game/${thing}-${light}-${view}.webp`

/** Tells the offer builder further down the page who to write to. */
export const CHOOSE_BUYER = 'graycommit:buyer'
