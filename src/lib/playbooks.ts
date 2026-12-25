import type { ShapeName } from '@/lib/particles/shapes'

/**
 * The playbooks: work that businesses already pay well for, which a person can
 * do with an AI subscription they already have. Each one sits close to the
 * buyer's own income, and none needs code. Rules: never promise or estimate
 * earnings, never invent customers or results, and never add a playbook that
 * sells stock research or investment advice (that needs SEBI registration).
 * Prompts are plain text that works in any general AI chat product.
 *
 * Keep "ad" and "ads" out of slugs: ad blockers hide those addresses and ids.
 */
export type Buyer = {
  label: string
  /** Opening line of the first message. Must be true of most buyers of this kind. */
  hook: string
  /** Fills {input} in the message. */
  input: string
}

export type Playbook = {
  slug: string
  /** Two or three words, for the offer builder and the scroll index. */
  short: string
  /** The shape the light takes for this job. */
  shape: ShapeName
  title: string
  /** One line for the homepage list. */
  summary: string
  buyer: string
  /** Why it pays well: what the work does for the buyer's own income. Never an amount. */
  why: string
  deliverable: string
  /** Why one piece of work keeps paying: the leverage. */
  leverage: string
  steps: string[]
  prompt: string
  /** What the person must do, because the AI can't be trusted with it. */
  yours: string[]
  /** How the same job climbs the four levels on the homepage. Level one is `steps`. */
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
    slug: 'brand-campaigns',
    short: 'Batch of ads',
    shape: 'campaign',
    title: 'Give a brand its next twenty ads',
    summary: 'Online shops and apps need new ads all the time, because people stop noticing the old ones. Bring the ideas, the words and the scripts.',
    buyer: 'Online shops, apps, gyms and course sellers that already spend money on ads.',
    why: 'They already pay to show their ads. A better one gets more out of the same budget.',
    deliverable: 'Twenty ads ready to test: five angles, four versions of each, with headlines, text and a short video script.',
    leverage: 'What you learn about one trade’s customers feeds the next batch, and the next client in that trade.',
    steps: [
      'Pick one brand and look up the ads it runs now, in Meta’s Ad Library and Google’s Ads Transparency Center. Both are free.',
      'Collect what its customers say in their own words: reviews, comments and questions.',
      'Have the AI turn the strongest reasons to buy into five angles, then write four versions of each.',
      'Cut every claim the brand can’t prove, send three ads free, and sell the full batch.',
    ],
    prompt: `You are helping me write ads for [brand], which sells [product] to [customer].
Below are customer reviews, followed by facts the brand has confirmed.

1. List the five strongest reasons people buy, with two exact quotes for each.
2. Turn each reason into one angle: the problem, the promise and the proof.
3. For each angle, write four versions: a headline under 40 characters, two sentences of text and a 20-second video script.

Use only the confirmed facts for claims. Mark anything that still needs proof as [CHECK]. Never invent reviews, results or discounts.

[paste reviews]
[paste brand facts]`,
    yours: ['Checking that every claim is true and allowed', 'Choosing which ads deserve the budget', 'Getting permission for any photo, face or voice'],
    growth: {
      again: 'Stay in one trade. What you learned about its customers gives the next brand a head start.',
      monthly: 'People tire of ads, so sell a new batch each month, built on what the last one taught you.',
      kit: 'Package your angles, prompts and briefs for owners who want to write their own.',
    },
    offer: {
      message: `{hook}

I'd like to write your next batch of ads: five angles taken from what your own customers say, with four versions of each, ready to test.

Send me {input} and I'll write three for free, so you can judge them. The full twenty are {price}.`,
      prep: 'Read 30 of their reviews and look up the ads they run now. Both are public.',
      buyers: [
        { label: 'Online shop', hook: 'The best lines for your next ad are probably sitting in your reviews.', input: 'a link to the product you most want to sell' },
        { label: 'App or software', hook: 'People have already explained why they like your app, in the app store reviews.', input: 'a note on the feature people stay for' },
        { label: 'Gym or studio', hook: 'Members often say in reviews why they stay. That belongs in your ads.', input: 'a link to the class or offer you want to fill' },
        { label: 'Course seller', hook: 'Students can often say in one line why a course was worth it. That line belongs in your ad.', input: 'your course page and a few student comments' },
      ],
    },
  },
  {
    slug: 'recordings-to-content',
    short: 'Month of posts',
    shape: 'posts',
    title: 'Turn one recording into a month of posts',
    summary: 'Coaches, consultants and founders talk well and publish rarely. Take one call and give them the month.',
    buyer: 'Experts whose clients find them through what they publish.',
    why: 'Clients find them through what they publish, and writing eats hours they could bill.',
    deliverable: 'One article, eight short posts and an email from each hour of recording, in the expert’s own words.',
    leverage: 'One hour of their time feeds a month. Your notes on their voice make each batch faster than the last.',
    steps: [
      'Ask for one existing recording: a webinar, a talk or a client call they may share.',
      'Pull out the claims and stories worth publishing, with the timestamp of each.',
      'Draft in their words, then cut anything they didn’t say.',
      'Give them the first batch to approve, and sell a monthly slot.',
    ],
    prompt: `Below is a transcript of [name] talking about [topic].

1. Pull out the ten strongest points. For each, give the exact words and the timestamp.
2. Describe how this person speaks: sentence length, favourite words, what they avoid.
3. Draft one short post from the best point, using their phrases.

Don't add facts, numbers or stories that aren't in the transcript. Mark any claim that needs a source.

[paste transcript]`,
    yours: ['Choosing what’s worth saying', 'Getting approval before anything is published', 'Removing confidential details'],
    growth: {
      again: 'Your format and checklists carry over to the next expert. Only the voice is new.',
      monthly: 'Sell a standing slot: one recording in, one month of drafts out.',
      kit: 'Package your prompts, voice notes and templates for other editors to buy.',
    },
    offer: {
      message: `{hook}

I'd like to turn one recording into a month of posts in your own words: an article, eight short posts and an email. Nothing goes out until you approve it.

Send me {input} and I'll draft three posts so you can judge them. A full month is {price}.`,
      prep: 'Draft one post from something they’ve already published, so they can hear their own voice in it.',
      buyers: [
        { label: 'Coach', hook: 'You explain things well out loud, and most of it is never heard again.', input: 'one talk or webinar you’re happy to share' },
        { label: 'Consultant', hook: 'Your best explanations probably happen in meetings, where only one client hears them.', input: 'one recorded talk that isn’t confidential' },
        { label: 'Founder', hook: 'People like hearing from a founder, and founders rarely have time to write.', input: 'one podcast, demo or talk' },
        { label: 'Trainer or teacher', hook: 'One good lesson holds enough ideas for weeks of posts.', input: 'one recorded lesson with no students in it' },
      ],
    },
  },
  {
    slug: 'sales-pages',
    short: 'Sales page',
    shape: 'page',
    title: 'Write the page where people decide to buy',
    summary: 'Course sellers, software companies and consultants have one page that does most of the selling. Rewrite it around what buyers really ask.',
    buyer: 'Course sellers, software companies, consultants and shops with one main thing to sell.',
    why: 'They pay to bring visitors to that page. A clearer one can turn more of them into customers.',
    deliverable: 'The full text of one page: headline, offer, proof, answers to doubts and the button, plus two headlines to test.',
    leverage: 'Your interview questions and your outline stay the same. Only the product and its buyers are new.',
    steps: [
      'Pick one page and write down who it’s for, what it sells and what it asks people to do.',
      'Talk to three recent buyers, or read fifty reviews and support questions. Look for what nearly stopped them.',
      'Have the AI sort the answers into reasons to buy and reasons to wait, then draft each section around them.',
      'Check every claim with the client, read the page aloud, and hand it over with two headlines to test.',
    ],
    prompt: `You are helping me rewrite the sales page for [product], sold to [customer] at [price].
Below are the current page, notes from customer interviews and facts the client has confirmed.

1. List the reasons people buy and the reasons they hesitate, with an exact quote for each.
2. List every question a buyer would have that the current page doesn't answer.
3. Write the new page in this order: headline, who it's for, the problem, the offer, the proof, the doubts, the price, and what happens after they click.

Use the customers' own words where you can, and only confirmed facts. Write [PROOF NEEDED] where a claim has nothing behind it.

[paste current page]
[paste notes]
[paste facts]`,
    yours: ['Talking to real buyers', 'Refusing claims the client can’t prove', 'Deciding what to leave out'],
    growth: {
      again: 'Stay with one kind of seller. The next page starts from your questions and your outline.',
      monthly: 'Test one change a month, such as the headline or the order, and report what happened.',
      kit: 'Sell your outline, questions and prompts to people who write their own page.',
    },
    offer: {
      message: `{hook}

I read {input} the way a buyer would and noted where I'd stop: [your finding].

I can rewrite the page around the questions your customers really ask. It's {price} for the finished text, with one round of changes. Shall I send you my notes first?`,
      prep: 'Read their page on your phone and write down the first question it doesn’t answer. That goes in the message.',
      buyers: [
        { label: 'Course seller', hook: "By the time someone opens your course page, they're already interested. The page has to settle the rest.", input: 'your course page' },
        { label: 'Software company', hook: 'People decide quickly whether a product is for them, and your home page does most of the talking.', input: 'your home page' },
        { label: 'Consultant', hook: 'When someone hears your name, the first thing they do is look you up.', input: 'your services page' },
        { label: 'Online shop', hook: 'One or two products probably bring in most of your sales, and each has a single page to do it.', input: "your best seller's page" },
      ],
    },
  },
  {
    slug: 'sales-emails',
    short: 'Sales emails',
    shape: 'emails',
    title: 'Write the emails that bring customers back',
    summary: 'Many shops send a receipt and then go quiet. Write the welcome, the reminder, the thank-you and the note to people who drifted off.',
    buyer: 'Online shops, gyms, hotels and course sellers with a customer list they rarely write to.',
    why: 'Winning a new customer costs money. Writing to the ones they already have costs almost nothing.',
    deliverable: 'Twelve emails in four sets, each with two subject lines, and a one-page plan for who gets what and when.',
    leverage: 'You write them once. The shop’s email app sends them to every new customer after that.',
    steps: [
      'Join the list, or ask to see every email a customer gets today.',
      'List the moments that matter: joined, nearly bought, bought, went quiet.',
      'Draft each email with the AI from the shop’s real products, policies and reviews.',
      'Check every name, price and link in a test inbox, then hand over the set with a one-page sending plan.',
    ],
    prompt: `You are helping me write automatic emails for [business], which sells [products] to [customers].
Below are its product facts, its policies and some customer reviews.

1. Plan four sets of emails: welcome, nearly bought, after the first order, and gone quiet for [90] days. For each email, say who gets it, when, and the one thing it should do.
2. Draft the welcome set: three emails under 120 words each, with two subject lines.
3. List every fact you need that isn't below.

Never invent discounts, deadlines or reviews. If there is no real deadline, don't hint at one.

[paste facts]
[paste reviews]`,
    yours: ['Making sure people agreed to get the emails', 'Checking every price, link and offer', 'Keeping the customer list out of the chat'],
    growth: {
      again: 'The moments are the same in every shop. The next one needs new words, not a new plan.',
      monthly: 'Write the month’s campaign emails too, and report which ones led to orders.',
      kit: 'Sell the twelve emails as templates for one trade, with your instructions.',
    },
    offer: {
      message: `{hook}

I'd like to write those emails for you: a welcome, a reminder for people who nearly bought, a thank-you, and a note to those who've gone quiet. Twelve in all, in your voice.

Send me {input} and I'll write the first one free. The full set is {price}.`,
      prep: 'Join their email list, if they have one, and write down what you get in the first week.',
      buyers: [
        { label: 'Online shop', hook: 'Someone who has already bought from you may well buy again, if they hear from you.', input: 'links to your three best sellers' },
        { label: 'Gym or studio', hook: 'Members often stop coming weeks before they cancel. The right email can reach them in between.', input: 'your class list and prices' },
        { label: 'Course seller', hook: 'The people who nearly joined your last course could still join the next one, if someone writes to them.', input: 'the page for your next course' },
        { label: 'Hotel or guest house', hook: 'A guest who loved their stay might book again, if you stay in touch.', input: 'your room types and the months you want to fill' },
      ],
    },
  },
  {
    slug: 'expert-books',
    short: 'Expert’s book',
    shape: 'book',
    title: 'Turn an expert’s talks into a book',
    summary: 'Plenty of consultants, founders and speakers have a book in them and no year to write it. Interview them and draft it in their own words.',
    buyer: 'Consultants, founders, speakers and teachers who want to be known for one idea.',
    why: 'A book can bring talks, press and better clients, and writing one alone can take a year of evenings.',
    deliverable: 'A finished manuscript of about ten chapters, built from recorded interviews and approved one chapter at a time.',
    leverage: 'One hour of talking gives you a chapter, and the same hour also gives you posts, a talk and a launch.',
    steps: [
      'Agree on one idea, one reader and ten chapter questions before anyone writes.',
      'Record one interview per chapter, with permission, and get a transcript.',
      'Have the AI sort the transcript into points and stories, then draft the chapter from those alone.',
      'Edit it by hand, get it approved, and sell the first chapter on its own so that both of you can judge the fit.',
    ],
    prompt: `You are helping me draft one chapter of a book by [author] for [reader]. The chapter answers this question: [question].
Below is the transcript of our interview about it.

1. List every point, story and example in the transcript, with its timestamp.
2. Suggest an order for the chapter, and say what you would leave out.
3. Describe how this person speaks: sentence length, favourite words, what they avoid.
4. Draft the first 800 words in their voice, using only what they said.

Mark every gap as [ASK]. Never add facts, studies, quotes or stories of your own.

[paste transcript]`,
    yours: ['Running the interviews', 'Editing every page by hand', 'Telling the author how you use AI, and checking what their publisher allows'],
    growth: {
      again: 'Your questions, agreement and checklist carry over. Only the idea and the voice are new.',
      monthly: 'Work in monthly stages: one or two chapters, approved and paid before the next begin.',
      kit: 'Sell your interview questions and chapter plan to experts who want to write their own.',
    },
    offer: {
      message: `{hook}

I'd like to help you turn that into a book. We record one conversation per chapter, I draft it in your own words, and nothing moves on until you approve it.

We could start with a single chapter. If you can spare an hour to talk about {input}, I'll write it up for {price}. Then you decide about the rest.`,
      prep: 'Take one of their public talks, write up two pages from it and attach them.',
      buyers: [
        { label: 'Consultant', hook: "You've probably explained your best idea to dozens of clients, one at a time.", input: 'the idea you explain most often' },
        { label: 'Founder', hook: 'People ask founders how they did it, and the full answer rarely fits in a podcast.', input: 'how the company began' },
        { label: 'Speaker', hook: "A good talk lasts an hour, and then it's gone unless someone writes it down.", input: 'your best-known talk' },
        { label: 'Teacher or coach', hook: "You've spent years learning what works for your students, and most of it probably isn't written down.", input: 'the lesson students thank you for' },
      ],
    },
  },
  {
    slug: 'tender-and-proposal-drafts',
    short: 'Bid draft',
    shape: 'bid',
    title: 'Draft the proposal before the deadline',
    summary: 'Good contractors skip tenders because the paperwork takes days. Read it, map it and get the first draft done.',
    buyer: 'Contractors, suppliers and agencies that bid for work and have no one to write.',
    why: 'One contract can be worth many times the cost of writing the bid, and the deadline won’t move.',
    deliverable: 'A checklist of every requirement, a full first draft and a list of what’s missing.',
    leverage: 'Company details, past projects and standard answers go into a library that serves every later bid.',
    steps: [
      'Take a past tender and build the requirement checklist as your sample.',
      'Collect the company’s certificates, projects and standard answers in one place.',
      'Draft each section against the checklist, and mark every gap.',
      'Have the client check each fact and submit it themselves.',
    ],
    prompt: `Below is a tender document, followed by facts about the company that wants to bid.

1. List every requirement as a table: requirement, page or clause, mandatory or optional, evidence needed.
2. Mark which requirements the company facts already meet, and which are missing.
3. Draft the section on [section], using only the company facts.

Write [MISSING] wherever a fact isn't provided. Never invent experience, certificates or numbers.

[paste tender]
[paste company facts]`,
    yours: ['Reading the mandatory clauses yourself', 'Making sure every claim is true', 'Charging for the work, whether or not the bid wins'],
    growth: {
      again: 'The company’s facts and answers go into a library, so the next bid starts half written.',
      monthly: 'Watch the tender sites for them and send a shortlist of matching notices each week.',
      kit: 'Sell your checklist and your answer library, emptied of client details, to other people who write bids.',
    },
    offer: {
      message: `{hook}

I can read the whole document, list every requirement and write the first draft from your real records. You check the facts and submit it yourself.

It's {price} for a draft, whether or not you win. Send me {input} and I'll return the list of requirements first.`,
      prep: 'Make the requirement list for one public tender in their trade, and attach it.',
      buyers: [
        { label: 'Contractor', hook: 'A tender can take days of paperwork before any work begins.', input: 'a tender you’re looking at' },
        { label: 'Equipment supplier', hook: 'A bid can fail on one missing certificate, however good the price is.', input: 'a tender you skipped because of the paperwork' },
        { label: 'Agency', hook: 'Proposals pull your best people away from paid work.', input: 'the last brief you had to answer in a hurry' },
        { label: 'Non-profit', hook: 'Grant forms ask similar questions in a different order every time.', input: 'a grant you’d like to apply for' },
      ],
    },
  },
]

export const playbook = (slug: string) => PLAYBOOKS.find((p) => p.slug === slug)
