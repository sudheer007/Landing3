import { LearnArticlePage, Source } from '@/components/learn-article'
import { learnMetadata } from '@/lib/learn'

const SLUG = 'track-corporate-actions'

export const metadata = learnMetadata(SLUG)

export default function TrackCorporateActionsPage() {
  return (
    <LearnArticlePage
      slug={SLUG}
      intro={
        <>
          Every company you own tells the market about its results, dividends, splits and bonuses. It doesn&apos;t
          tell you directly. It files a notice with the stock exchanges, and it&apos;s up to you to look. Here&apos;s
          where to look, why it&apos;s easy to miss, and a weekly routine that costs nothing.
        </>
      }
    >
      <h2>Where this information is published</h2>
      <p>
        Under SEBI&apos;s listing rules (the Listing Obligations and Disclosure Requirements Regulations, 2015), listed
        companies must disclose these events to the stock exchanges. The filings are public and free.
      </p>
      <ul>
        <li>
          <strong>NSE.</strong> The{' '}
          <Source href="https://www.nseindia.com/companies-listing/corporate-filings-announcements">Corporate Filings</Source>{' '}
          section of nseindia.com has separate pages for{' '}
          <Source href="https://www.nseindia.com/companies-listing/corporate-filings-announcements">Announcements</Source>,{' '}
          <Source href="https://www.nseindia.com/companies-listing/corporate-filings-actions">Corporate Actions</Source> and{' '}
          <Source href="https://www.nseindia.com/companies-listing/corporate-filings-financial-results">Financial Results</Source>.
          Search by the stock&apos;s symbol.
        </li>
        <li>
          <strong>BSE.</strong> bseindia.com has matching announcement, corporate action and results pages. Search by
          company name or scrip code.
        </li>
        <li>
          <strong>The company&apos;s website.</strong> Most also post results and notices in an investor relations
          section.
        </li>
      </ul>
      <p>What each event looks like:</p>
      <ul>
        <li>
          <strong>Results.</strong> Quarterly results are due within 45 days of the quarter&apos;s end, and annual
          audited results within 60 days of the financial year&apos;s end. Before that, the company files a notice of the
          board meeting that will consider them. That notice gives you the results date.
        </li>
        <li>
          <strong>Dividends.</strong> A dividend comes with a record date: shareholders on the company&apos;s books on
          that date get it. Since India moved to T+1 settlement, the ex-date is usually the same day as the record date.
          Shares bought on or after the ex-date don&apos;t carry that dividend. Payment comes later, on its own date.
        </li>
        <li>
          <strong>Splits and bonuses.</strong> Both change your share count and the price per share, not the total value
          of your holding at that moment. The price adjusts on the ex-date. The new shares reach your demat account some
          days later.
        </li>
      </ul>

      <h2>Why it&apos;s easy to miss</h2>
      <ul>
        <li>
          <strong>The feeds mix everyone together.</strong> Thousands of Indian companies file into the same stream. Your
          stocks are buried in it.
        </li>
        <li>
          <strong>Filings are written for regulators.</strong> Most are PDFs, and the date you need may sit on page two.
        </li>
        <li>
          <strong>One event has several dates.</strong> Announcement, ex-date or record date, and payment or credit date
          can be weeks apart.
        </li>
        <li>
          <strong>Adjusted prices look like falls.</strong> On a split or bonus ex-date, the price drops in proportion
          to the new share count. If you missed the filing, it can look like a sharp loss when your holding&apos;s value
          hasn&apos;t changed.
        </li>
        <li>
          <strong>Nothing reaches you unless you set it up.</strong> A filing waits on the exchange&apos;s website until
          you look.
        </li>
      </ul>

      <h2>A free weekly routine</h2>
      <ol>
        <li>
          <strong>Make a list</strong> of each stock&apos;s name, NSE symbol and BSE scrip code.
        </li>
        <li>
          <strong>Pick one fixed slot</strong> each week, such as Saturday morning.
        </li>
        <li>
          <strong>Check Corporate Actions</strong> on NSE for each symbol. Note any new ex-dates, record dates, and
          payment or credit dates.
        </li>
        <li>
          <strong>Check Announcements</strong> for board meeting notices that mention financial results. Add each
          results date to your list.
        </li>
        <li>
          <strong>Read the results</strong> once published: the filing itself, not a headline about it.
        </li>
        <li>
          <strong>Confirm the credit.</strong> After a payment date, check your bank account for the dividend. After a
          split or bonus, check your demat statement for the new shares.
        </li>
      </ol>
      <p>
        Keep one sheet with seven columns: stock, event, announced on, ex or record date, payment or credit date, filing
        link, and checked. NSE also publishes <Source href="https://www.nseindia.com/rss-feed">RSS feeds</Source> for
        announcements and corporate actions that work in any feed reader.
      </p>

      <h2>How Portfolio Watch does it every day</h2>
      <p>
        Portfolio Watch is part of Graycommit Go Pro. Add the stocks you own or follow to your portfolio or watchlist, up
        to 200. Every day at 4:45 pm IST, after the Indian market closes, it compares the latest data with the previous
        check and shows an in-app alert for:
      </p>
      <ul>
        <li>
          a results date in the next 7 days, marked &ldquo;expected around&rdquo; when the company hasn&apos;t confirmed
          the date;
        </li>
        <li>newly published quarterly results;</li>
        <li>a new ex-dividend date, with the payment date when it&apos;s known;</li>
        <li>
          a split or bonus (our data provider records both the same way, so the alert says &ldquo;split or bonus&rdquo;);
        </li>
        <li>a close-to-close price move of 5% or more.</li>
      </ul>
      <p>
        Each alert shows its source type and date. The data comes from our market-data providers, not straight from the
        exchange filing, so open the filing on NSE or BSE for the full document. Alerts appear in the app only, not by
        push or email. Pro costs ₹499 a month or ₹2,499 a year. The free plan includes a watchlist, pre-built screens
        and three stock reports a day.
      </p>
    </LearnArticlePage>
  )
}
