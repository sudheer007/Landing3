/**
 * The two jobs this site gives to the AI subscription a person already pays
 * for: content first, then ads. Rules: never promise or estimate
 * earnings, never invent customers or results, and never add a playbook that
 * sells stock research or investment advice (that needs SEBI registration).
 * Prompts are plain text that works in any general AI chat product.
 *
 * Keep "ad" and "ads" out of slugs: ad blockers hide those addresses and ids.
 */
export type Buyer = {
  /** As it reads after "for". */
  label: string
  /** Opening line of the first message. Must be true of most buyers of this kind. */
  hook: string
  /** Fills {input} in the message. */
  input: string
}

export type Playbook = {
  slug: string
  short: 'Ads' | 'Content'
  /** As it reads after "I'll make". */
  makes: string
  title: string
  summary: string
  buyer: string
  /** Why it pays well: what the work does for the buyer's own income. Never an amount. */
  why: string
  deliverable: string
  /** Why one piece of work keeps paying: the leverage. */
  leverage: string
  /** The AI's share of the work, and the part that can't be handed over. */
  ai: string[]
  yours: string[]
  steps: string[]
  prompt: string
  /** What to paste with the prompt, and what to do with the answer (launcher.tsx). */
  start: { add: string; check: string }
  /** Where the job can go after the first client. */
  growth: { again: string; monthly: string; kit: string }
  offer: {
    /** The first message. {hook}, {input} and {price} are filled in by src/lib/offers.ts. */
    message: string
    /** What to do before sending it, so the message is honest. */
    prep: string
    buyers: Buyer[]
  }
}

export const PLAYBOOKS: Playbook[] = [
  {
    slug: 'recordings-to-content',
    short: 'Content',
    makes: 'twenty posts',
    title: 'Turn one conversation into a month of posts',
    summary: 'Founders, coaches and consultants talk well and post rarely. Record one conversation and give them the month.',
    buyer: 'Founders, coaches, consultants and teachers whose clients find them through what they publish.',
    why: 'Being seen brings them clients, and writing eats hours they could bill.',
    deliverable: 'Twenty posts in their own words, five a week: a video clip, a carousel, a post, a story and an email.',
    leverage: 'One hour of their time feeds a month. Your notes on their voice make each batch faster than the last.',
    ai: [
      'Finds the lines worth keeping in the transcript',
      'Learns how they speak, then drafts all twenty posts',
      'Turns each idea into a clip, a carousel, a post, a story and an email',
    ],
    yours: [
      'Asking the questions that get good answers',
      'Choosing what’s worth saying',
      'Getting approval before anything is published',
      'Removing confidential details',
    ],
    steps: [
      'Record one conversation of about an hour, or ask for a talk they already have. Get permission to use it.',
      'Have the AI find the four best things they said, with the exact words and the timestamp of each.',
      'Turn each one into a week: a video clip cut from the recording, a carousel, a post, a story and an email. Keep their phrases.',
      'Cut anything they didn’t say, and send the first week to approve.',
      'Charge for the month. Then offer the next one.',
    ],
    prompt: `Below is a transcript of [name] talking about [topic].

1. Pull out the four strongest things they said. For each, give the exact words and the timestamp.
2. Describe how this person speaks: sentence length, favourite words, what they avoid.
3. Turn each of the four into one week of posts: the best 30 seconds to cut as a video, a carousel of six slides, a short post, a story and an email under 150 words.

Use their own phrases. Don't add facts, numbers or stories that aren't in the transcript. Mark any claim that needs a source as [CHECK].

[paste transcript]`,
    start: {
      add: 'Add the transcript of one good conversation, with permission to use it.',
      check: 'Cut anything they didn’t say, and send the first week for approval. Then charge for the month.',
    },
    growth: {
      again: 'Your questions, format and checklists carry over to the next person. Only the voice is new.',
      monthly: 'Offer a standing slot: one conversation in, one month of posts out.',
      kit: 'Package your prompts, questions and templates for other editors to buy.',
    },
    offer: {
      message: `{hook}

I'd like to turn one conversation into twenty posts in your own words, five a week for a month: clips, carousels, posts, stories and emails. Nothing goes out until you approve it.

Send me {input} and I'll draft three posts so you can judge them. The full month is {price}.`,
      prep: 'Draft one post from something they’ve already published, so they can hear their own voice in it.',
      buyers: [
        { label: 'a founder', hook: 'People like hearing from a founder, and founders rarely have time to write.', input: 'one podcast, demo or talk' },
        { label: 'a coach', hook: 'You explain things well out loud, and most of it is never heard again.', input: 'one talk or webinar you’re happy to share' },
        { label: 'a consultant', hook: 'Your best explanations probably happen in meetings, where only one client hears them.', input: 'one recorded talk that isn’t confidential' },
        { label: 'a teacher', hook: 'One good lesson holds enough ideas for weeks of posts.', input: 'one recorded lesson with no students in it' },
      ],
    },
  },
  {
    slug: 'brand-campaigns',
    short: 'Ads',
    makes: 'twenty ads',
    title: 'Give a brand its next twenty ads',
    summary: 'Shops and apps need new ads all the time, because people stop noticing the old ones. Bring them twenty at once.',
    buyer: 'Online shops, apps, gyms and course sellers that already spend money on ads.',
    why: 'They already pay to show their ads. A better one gets more out of the same budget.',
    deliverable: 'Twenty ads ready to test: five reasons to buy, four versions of each, with the picture, the headline, the text and a short video script.',
    leverage: 'What you learn about one trade’s customers feeds the next batch, and the next client in that trade.',
    ai: [
      'Reads every review and finds the reasons people buy',
      'Writes twenty headlines, texts and video scripts',
      'Drafts the pictures around the real product',
    ],
    yours: [
      'Checking that every claim is true and allowed',
      'Choosing which ads deserve the budget',
      'Getting permission for any photo, face or voice',
      'Following each platform’s rules on AI pictures',
    ],
    steps: [
      'Pick one brand and look up the ads it runs now, in Meta’s Ad Library and Google’s Ads Transparency Center. Both are free.',
      'Collect what its customers say in their own words: reviews, comments and questions.',
      'Have the AI turn the five strongest reasons to buy into five ideas, then write four versions of each.',
      'Make the pictures with your AI’s image tool, starting from the brand’s own photos. The product must look exactly like the real one.',
      'Cut every claim the brand can’t prove, send three ads free, and charge for the full batch.',
    ],
    prompt: `You are helping me make ads for [brand], which sells [product] to [customer].
Below are customer reviews, followed by facts the brand has confirmed.

1. List the five strongest reasons people buy, with two exact quotes for each.
2. Turn each reason into one idea that could only be about this product. Start from something people already do or feel, not from a slogan.
3. For each idea, write four versions: a headline under 40 characters, two sentences of text, the picture in one sentence, and a 20-second video script.

Use only the confirmed facts for claims. Mark anything that still needs proof as [CHECK]. Never invent reviews, results or discounts.

[paste reviews]
[paste brand facts]`,
    start: {
      add: 'Add the brand’s reviews and the facts it has confirmed. If your AI can’t make pictures, use its descriptions with one that can.',
      check: 'Cut every claim the brand can’t prove, and send three ads free. Then charge for all twenty.',
    },
    growth: {
      again: 'Stay in one trade. What you learned about its customers gives the next brand a head start.',
      monthly: 'People tire of ads, so make a new batch each month, built on what the last one taught you.',
      kit: 'Package your prompts, ideas and briefs for owners who want to make their own.',
    },
    offer: {
      message: `{hook}

I'd like to make your next batch of ads: five reasons to buy, taken from what your own customers say, with four versions of each, ready to test.

Send me {input} and I'll make three for free, so you can judge them. The full twenty are {price}.`,
      prep: 'Read 30 of their reviews and look up the ads they run now. Both are public.',
      buyers: [
        { label: 'an online shop', hook: 'The best lines for your next ad are probably sitting in your reviews.', input: 'a link to the product you most want to sell' },
        { label: 'an app', hook: 'People have already explained why they like your app, in the app store reviews.', input: 'a note on the feature people stay for' },
        { label: 'a gym or studio', hook: 'Members often say in reviews why they stay. That belongs in your ads.', input: 'a link to the class or offer you want to fill' },
        { label: 'a café', hook: 'Your regulars have probably written your next ad already, in your reviews.', input: 'a photo of the thing people come back for' },
        { label: 'a course seller', hook: 'Students can often say in one line why a course was worth it. That line belongs in your ad.', input: 'your course page and a few student comments' },
      ],
    },
  },
]

/** The job that "Change a word" is about. */
export const ADS = 'brand-campaigns'

export const playbook = (slug: string) => PLAYBOOKS.find((p) => p.slug === slug)
