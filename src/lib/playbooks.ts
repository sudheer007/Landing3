import type { ShapeName } from '@/lib/particles/shapes'

/**
 * The playbooks: paid work a person can do with an AI subscription they
 * already have. Rules: never promise or estimate earnings, never invent
 * customers or results, and never add a playbook that sells stock research or
 * investment advice (that needs SEBI registration). Prompts are plain text
 * that works in any general AI chat product.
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
  deliverable: string
  /** Why one piece of work keeps paying: the leverage. */
  leverage: string
  steps: string[]
  prompt: string
  /** What the person must do, because the AI can't be trusted with it. */
  yours: string[]
  /** How the same job climbs the four levels on the homepage. Level one is `steps`. */
  growth: { again: string; monthly: string; tool: string }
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
    slug: 'monthly-numbers-report',
    short: 'Monthly report',
    shape: 'report',
    title: 'Turn messy spreadsheets into a monthly report',
    summary: 'Shops, clinics and agencies export numbers every month and rarely read them. Send them two pages they will.',
    buyer: 'Owners of small businesses that already keep records in Excel, Tally or a billing app.',
    deliverable: 'A two-page report each month: what changed, what looks odd, and three questions for the owner.',
    leverage: 'You build the cleaning steps and the layout once. Every month after that, only the data is new.',
    steps: [
      'Ask one owner you know for last month’s export, with customer names removed.',
      'Use the AI to clean the columns and list what changed from the month before.',
      'Recalculate every figure you plan to show in the spreadsheet itself.',
      'Write the two pages, walk the owner through them, and offer the next month as paid work.',
    ],
    prompt: `You are helping me write a monthly report for the owner of a [type of business].
Below is this month's data and last month's data as CSV.

1. List any missing, duplicate or inconsistent rows before you analyse anything.
2. Give the five largest changes between the two months, with the row or column each one comes from and the formula you used.
3. Suggest three questions the owner should ask about these changes.

Don't guess at causes. If the data can't answer something, say so.

[paste data]`,
    yours: ['Checking every number against the source file', 'Keeping customer data out of the chat', 'Knowing which change matters to this owner'],
    growth: {
      again: 'Keep the cleaning steps and the layout. The next client who uses the same billing app needs far less setup.',
      monthly: 'Have the draft prepared on the first of each month, then check the figures before it goes out.',
      tool: 'Let clients upload the export and get the draft themselves, with your checks built in.',
    },
    offer: {
      message: `{hook}

I'd like to turn that file into a two-page report for you each month: what changed, what looks odd and what to ask about it.

Send me {input} and I'll make the first one so you can judge it. If it's useful, each month after that is {price}.`,
      prep: 'Make one report from a sample export, so you know how long it takes and which checks you need.',
      buyers: [
        { label: 'Online shop', hook: "Your store exports every order, but it's hard to learn anything from a file that long.", input: 'last month’s orders, with customer names removed,' },
        { label: 'Restaurant or café', hook: 'Your billing app knows which dishes and hours changed this month. Getting it to tell you is another matter.', input: 'last month’s sales export' },
        { label: 'Agency', hook: 'Somewhere in your time sheets and invoices is the answer to which clients take more than they pay for.', input: 'last month’s time and invoice exports, with client names removed,' },
        { label: 'Gym or studio', hook: 'Your booking app can show which classes fill up and which quietly empty, if someone reads the export.', input: 'last month’s bookings, with member names removed,' },
      ],
    },
  },
  {
    slug: 'process-documents',
    short: 'Process manual',
    shape: 'manual',
    title: 'Write down how a business actually works',
    summary: 'Every growing team has steps that live in one person’s head. Interview them and hand over the manual.',
    buyer: 'Teams of 5 to 50 people that are hiring, or that depend on one person who knows everything.',
    deliverable: 'A set of step-by-step guides, each tested by someone who has never done the task.',
    leverage: 'One recorded hour of interview becomes several documents, and your interview questions work for the next client.',
    steps: [
      'Pick one task the team gets wrong or explains often.',
      'Record a 30-minute call with the person who does it, with their permission.',
      'Turn the transcript into numbered steps, then list every gap the AI finds.',
      'Have a new person follow the guide, fix where they get stuck, then price the next five guides.',
    ],
    prompt: `Below is the transcript of someone explaining how they do this task: [task].

Turn it into a guide for a person doing it for the first time:
- What they need before they start
- Numbered steps, one action in each
- What a correct result looks like
- What usually goes wrong, only if the transcript mentions it

Then list every step where the transcript is unclear or skips something, as questions I should ask. Don't fill the gaps yourself.

[paste transcript]`,
    yours: ['Running the interview', 'Asking the follow-up questions', 'Watching a real person use the guide'],
    growth: {
      again: 'Reuse your interview questions and your guide format with the next team.',
      monthly: 'Offer a regular review: what changed in the business, and which guides are now out of date.',
      tool: 'Put the guides behind a private assistant that the team can ask.',
    },
    offer: {
      message: `{hook}

I'd like to write it down for you. We record one 30-minute call about {input}, and I send back a step-by-step guide that a new person can follow.

The first guide is free, so you can judge it. After that it's {price} each.`,
      prep: 'Write one guide for a task you know well yourself, and use it as your sample.',
      buyers: [
        { label: 'Clinic front desk', hook: 'When someone new joins your front desk, they probably learn by asking whoever is nearby.', input: 'how you book and confirm a visit' },
        { label: 'Growing agency', hook: 'When an agency grows, every new person learns by interrupting someone.', input: 'how you take on a new client' },
        { label: 'Online shop', hook: 'Returns, refunds and damaged parcels are often handled from memory.', input: 'how you handle a return' },
        { label: 'Workshop', hook: 'In a lot of workshops, the steps live in one person’s head.', input: 'how an order goes from quote to delivery' },
      ],
    },
  },
  {
    slug: 'small-internal-tools',
    short: 'Small tool',
    shape: 'tool',
    title: 'Build the small tool nobody has time to build',
    summary: 'A quote calculator, an inventory tracker, a form that fills a document. Too small for a software agency, ideal for you.',
    buyer: 'Teams that copy and paste between the same two places every day.',
    deliverable: 'One working tool that does one job, with a page of instructions and a month of fixes.',
    leverage: 'Many businesses share the same chore. Your second quote calculator starts from the first.',
    steps: [
      'Watch someone do the repetitive task and count the clicks.',
      'Describe the inputs, rules and output in one page and get it agreed.',
      'Build the smallest version with the AI, in a spreadsheet if that’s enough.',
      'Test it on ten past cases where the right answer is known, then hand it over.',
    ],
    prompt: `I want to build a small tool for a team that does this by hand: [describe the task, inputs and output].

Before you write any code:
1. Ask me up to eight questions about rules and exceptions.
2. Tell me whether a spreadsheet would be enough, and why.
3. List what could go wrong if the tool gives a wrong answer.

Once I answer, build the smallest version that works and give me ten test cases, including awkward ones.`,
    yours: ['Agreeing the rules in writing', 'Testing on real past cases', 'Looking after passwords and customer data'],
    growth: {
      again: 'Sell the same calculator to the next business in that trade, with their own rates.',
      monthly: 'Charge a monthly fee for hosting, fixes and small changes.',
      tool: 'Add sign-in and billing, and sell it as a product.',
    },
    offer: {
      message: `{hook}

I can build {input}. You tell me the rules, I build it, and we test it on ten past cases before you rely on it.

It's {price}, with a month of fixes included. Could I watch someone do the job once?`,
      prep: 'Build one tiny tool you can show on your phone, even if it only does one sum.',
      buyers: [
        { label: 'Contractor', hook: 'Working out a quote by hand takes time, and two people rarely get the same number.', input: 'a small calculator that turns your measurements and rates into a quote' },
        { label: 'Property manager', hook: 'Rent dates and repair requests are easy to lose across calls and messages.', input: 'one simple list with dates, names and reminders' },
        { label: 'Online seller', hook: 'Listing one product on three sites usually means typing it three times.', input: 'one sheet that fills in all three listings' },
        { label: 'Caterer', hook: 'When the guest count changes, someone has to redo the whole order.', input: 'a small calculator that updates the order when the count changes' },
      ],
    },
  },
  {
    slug: 'customer-review-research',
    short: 'Review brief',
    shape: 'reviews',
    title: 'Read all the reviews and report what customers want',
    summary: 'Owners read their latest three reviews. You read three hundred, theirs and their rivals’, and bring back the pattern.',
    buyer: 'Restaurants, clinics, hotels, tutors and online sellers with public reviews.',
    deliverable: 'A short brief: top complaints, top praise, how rivals compare, with a real quote behind each point.',
    leverage: 'The method is the same in every town and trade. One brief becomes the sample that sells the next.',
    steps: [
      'Choose one trade in one area and collect reviews by hand from public pages.',
      'Have the AI sort them into themes, with a count and exact quotes for each.',
      'Check the quotes and counts against the originals.',
      'Send one finding free to three owners, and offer the full brief for a price.',
    ],
    prompt: `Below are numbered customer reviews for [business] and for [competitors].

1. Group them into themes. For each theme, give the review numbers, a count and two exact quotes.
2. Compare the businesses theme by theme.
3. List the three changes that customers ask for most often, using only what the reviews say.

Quote word for word. If a theme has fewer than three reviews, label it "weak evidence".

[paste reviews]`,
    yours: ['Following each site’s rules on collecting content', 'Checking the quotes are real', 'Spotting reviews that look fake'],
    growth: {
      again: 'Same trade, next town. The method and the layout don’t change.',
      monthly: 'Read the new reviews each month and send a short note on what moved.',
      tool: 'Give owners a page that shows their themes, using sources that allow it.',
    },
    offer: {
      message: `{hook}

I've been reading {input}. One thing stood out: [your finding, with a real quote].

I can put the whole pattern into a short brief: what people complain about, what they praise and how you compare, with a quote behind every point. It's {price}. Would that help?`,
      prep: 'Read at least 30 of their reviews and find one true, specific thing. The message doesn’t work without it.',
      buyers: [
        { label: 'Restaurant', hook: 'Your latest reviews are easy to read. The pattern is in the few hundred before them.', input: 'your public reviews and those of three places nearby' },
        { label: 'Hotel or guest house', hook: 'Guests often say in reviews why they’d pick you, or the place next door.', input: 'your public reviews and those of three hotels nearby' },
        { label: 'Clinic', hook: 'Reviews of a clinic say a lot about waiting and booking, which are things you can fix.', input: 'your public reviews and those of three clinics nearby' },
        { label: 'Coaching centre', hook: 'Parents often explain in reviews why they chose a centre, or why they left.', input: 'your public reviews and those of three centres nearby' },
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
      tool: 'Package your prompts and templates as a kit that other editors can buy.',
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
    slug: 'tender-and-proposal-drafts',
    short: 'Bid draft',
    shape: 'bid',
    title: 'Draft the proposal before the deadline',
    summary: 'Good contractors skip tenders because the paperwork takes days. Read it, map it and get the first draft done.',
    buyer: 'Contractors, suppliers and agencies that bid for work and have no one to write.',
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
      tool: 'Sell your requirement checklist builder to other people who write bids.',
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
