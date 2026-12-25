import { SEBI_DISCLAIMER } from '@/lib/site'

/**
 * Pricing FAQ. The first five also feed the FAQPage JSON-LD in pricing/layout.tsx,
 * so the structured data always matches the visible page word for word.
 * Every answer must be true of the shipped app; check before editing.
 */
export const FAQS: { q: string; a: string }[] = [
  {
    q: 'Is Graycommit Go investment advice?',
    a: `No. ${SEBI_DISCLAIMER} You choose the filters, read the data and make your own decisions.`,
  },
  {
    q: 'Do you give stock tips or market calls?',
    a: "No. We don't tell anyone what to trade. If someone claiming to be Graycommit sends you a tip, it isn't us.",
  },
  {
    q: 'What is Portfolio Watch?',
    a: "A Pro feature. Add the stocks you own or track, up to 200. Once a day, after the market closes, the app lists what changed on them: price moves of 5% or more, results, dividends, splits and bonuses, shareholding changes and insider filings, each with its source and date. Alerts appear in the app; there are no push notifications or emails yet.",
  },
  {
    q: 'Which stocks does it cover?',
    a: 'About 543 Indian stocks (the Nifty 500 and more) and the S&P 500.',
  },
  {
    q: 'How do I pay, and can I cancel?',
    a: "You pay through Razorpay. Cancel any time from Manage Subscription in the app. Pro stays on until the end of the period you've paid for.",
  },
  {
    q: 'Does one subscription work on the web and on Android?',
    a: 'Yes. Sign in with the same Google or email account in the web app and in the Android app.',
  },
  {
    q: 'Is the data live?',
    a: "Prices refresh every 15 seconds while the app is open. We don't promise exchange-real-time data.",
  },
  {
    q: 'Can I get a refund?',
    a: "Monthly and yearly payments aren't refundable, except in the cases set out in our Refund Policy. When you cancel, Pro stays on until your paid period ends.",
  },
  {
    q: 'Can I delete my account?',
    a: 'Yes, in the app under Profile → Delete account. It removes your profile, watchlists, screens and portfolio.',
  },
]

/** How many FAQs go into the FAQPage structured data. */
export const FAQ_SCHEMA_COUNT = 5
