/**
 * The playbooks: paid work a person can do with an AI subscription they
 * already have. Rules: never promise or estimate earnings, never invent
 * customers or results, and never add a playbook that sells stock research or
 * investment advice (that needs SEBI registration). Prompts are plain text
 * that works in any general AI chat product.
 */
export type Playbook = {
  slug: string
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
}

export const PLAYBOOKS: Playbook[] = [
  {
    slug: 'monthly-numbers-report',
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
  },
  {
    slug: 'process-documents',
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
  },
  {
    slug: 'small-internal-tools',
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
  },
  {
    slug: 'customer-review-research',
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
  },
  {
    slug: 'recordings-to-content',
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
  },
  {
    slug: 'tender-and-proposal-drafts',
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
  },
]

export const playbook = (slug: string) => PLAYBOOKS.find((p) => p.slug === slug)
