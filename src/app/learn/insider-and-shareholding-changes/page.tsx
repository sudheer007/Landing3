import { LearnArticlePage, Source } from '@/components/learn-article'
import { learnMetadata } from '@/lib/learn'

const SLUG = 'insider-and-shareholding-changes'

export const metadata = learnMetadata(SLUG)

export default function InsiderAndShareholdingChangesPage() {
  return (
    <LearnArticlePage
      slug={SLUG}
      intro={
        <>
          Two public filings show who owns a listed Indian company and how that is changing: insider trading disclosures
          and shareholding patterns. Both are free to read. Here&apos;s what they are, where to find them, how to read
          them, and what they can&apos;t tell you.
        </>
      }
    >
      <h2>First, &ldquo;insider trading&rdquo; means two different things</h2>
      <p>
        In everyday speech, insider trading means trading while holding unpublished price-sensitive information. That is
        prohibited under the SEBI (Prohibition of Insider Trading) Regulations, 2015.
      </p>
      <p>
        An <strong>insider trading disclosure</strong> is something else. Promoters, directors and certain employees may
        trade their company&apos;s shares within the rules, but must report those trades. The disclosure is that report
        of a permitted trade, not evidence of wrongdoing.
      </p>

      <h2>Insider trading disclosures</h2>
      <ul>
        <li>
          <strong>Who files.</strong> Promoters, promoter group members, directors and &ldquo;designated persons&rdquo;
          (employees the company names under the regulations).
        </li>
        <li>
          <strong>When.</strong> If a person&apos;s trades in a calendar quarter add up to more than ₹10 lakh in value,
          they tell the company within two trading days. The company then tells the stock exchanges within two trading
          days of hearing about it.
        </li>
        <li>
          <strong>Where.</strong> On NSE, under Corporate Filings,{' '}
          <Source href="https://www.nseindia.com/companies-listing/corporate-filings-insider-trading">Insider Trading</Source>.
          BSE publishes the same disclosures on bseindia.com.
        </li>
      </ul>
      <p>
        A related filing covers large holders, who may not be insiders. Under SEBI&apos;s takeover regulations (the
        Substantial Acquisition of Shares and Takeovers Regulations, 2011), anyone whose holding, with people acting with
        them, reaches 5% of a company must disclose it, and then every change of 2% or more. These go to the company and
        the exchanges within two working days.
      </p>

      <h2>Shareholding patterns</h2>
      <p>
        Every quarter, each listed company files its shareholding pattern with the exchanges, within weeks of the
        quarter&apos;s end. It splits owners into groups:
      </p>
      <ul>
        <li>
          <strong>Promoter and promoter group.</strong> It also shows how many of those shares are pledged or otherwise
          encumbered.
        </li>
        <li>
          <strong>Public, institutions.</strong> Mutual funds, insurance companies, foreign portfolio investors and
          similar.
        </li>
        <li>
          <strong>Public, non-institutions.</strong> Individuals, companies and other holders.
        </li>
      </ul>
      <p>
        On NSE, it&apos;s under Corporate Filings,{' '}
        <Source href="https://www.nseindia.com/companies-listing/corporate-filings-shareholding-pattern">Shareholding Pattern</Source>.
        BSE has the same filings on bseindia.com.
      </p>

      <h2>How to read one</h2>
      <p>
        <strong>An insider trading disclosure.</strong> Look at five things:
      </p>
      <ol>
        <li>
          <strong>Who:</strong> the person&apos;s name and category, such as promoter, director or designated person.
        </li>
        <li>
          <strong>What:</strong> the number of shares and their value.
        </li>
        <li>
          <strong>How:</strong> the mode, such as a market trade, an off-market transfer, a gift, an allotment under an
          employee stock option plan, or a pledge being created or released.
        </li>
        <li>
          <strong>Before and after:</strong> the person&apos;s holding as a percentage, before and after. This shows the
          trade&apos;s size against what they already held.
        </li>
        <li>
          <strong>When:</strong> the date of the trade and the date the company was told.
        </li>
      </ol>
      <p>
        <strong>A shareholding pattern.</strong> Compare the same category across two quarters, such as promoter holding
        in September against June. Percentages are of total shares, so when a company issues new shares, a group&apos;s
        percentage can fall without anyone in it trading.
      </p>

      <h2>What they tell you, and what they don&apos;t</h2>
      <p>They tell you who holds the shares, how that changed, by how much, when, and by what kind of transaction.</p>
      <p>
        They don&apos;t tell you why. A promoter may sell to pay tax, meet personal needs or move shares within the
        family. An employee may sell shares from a stock option. The disclosure records the trade, not the reason.
      </p>
      <p>
        They aren&apos;t instant. Insider disclosures can arrive days after the trade. A shareholding pattern is a
        snapshot of the quarter&apos;s last day, published weeks later. Neither predicts what a share price will do, and
        Graycommit doesn&apos;t read them that way for you.
      </p>

      <h2>How Portfolio Watch tracks this every day</h2>
      <p>
        Portfolio Watch is part of Graycommit Go Pro. Add the stocks you own or follow to your portfolio or watchlist, up
        to 200. Every day at 4:45 pm IST, after the Indian market closes, it shows an in-app alert when:
      </p>
      <ul>
        <li>
          institutional holding, or mutual fund and ETF holding, changes by 0.5 percentage points or more;
        </li>
        <li>insider holding changes by 0.1 percentage points or more;</li>
        <li>a new insider transaction from the last 30 days appears in our data.</li>
      </ul>
      <p>
        What it doesn&apos;t cover: the data comes from our market-data providers, not straight from exchange filings.
        For Indian stocks, insider transactions are available for only some companies. &ldquo;Insider holding&rdquo; is
        our provider&apos;s figure, not the official promoter holding. Promoter holding and pledges aren&apos;t tracked,
        because we don&apos;t yet have a source we trust for them. For those, use the shareholding pattern on NSE or BSE.
      </p>
      <p>
        Each alert shows its source type and date. Alerts appear in the app only. Pro costs ₹499 a month or ₹2,499 a
        year, and the free plan includes a watchlist, pre-built screens and three stock reports a day.
      </p>
    </LearnArticlePage>
  )
}
