import Link from 'next/link'
import { Landscape } from '@/components/landscape'
import { ResearchLab } from '@/components/research-lab'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { APP_SIGNUP_URL, PLAY_STORE_URL, PRICES } from '@/lib/site'

const approach = [
  ['Find the change', 'A company reports higher earnings. Start with the reporting period. Is the comparison with last quarter or the same quarter last year?'],
  ['Trace the cause', 'Read the operating margin alongside revenue. Then look for one-off gains. A profit increase from selling a building tells a different story from one driven by customer orders.'],
  ['Check the peers', 'Compare margins across companies in the same sector. If peers saw the same change, look for a shared cause, such as lower input costs.'],
]

export default function Home() {
  return (
    <main className="gc-home">
      <Landscape />
      <section className="gc-section gc-wrap gc-method" id="approach">
        <div>
          <p className="gc-kicker">Our approach</p>
          <h2>Profit rose.<br /><em>What changed?</em></h2>
          <p className="gc-body">A single number can hide several stories. Here’s how we’d read an earnings release.</p>
        </div>
        <ol>
          {approach.map(([title, copy], i) => (
            <li key={title}><span className="gc-mono">0{i + 1}</span>
              <div><h3>{title}</h3><p>{copy}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <ResearchLab />
      <section className="gc-wrap gc-section" id="features">
        <p className="gc-kicker">Graycommit Go</p>
        <h2>Your portfolio, <em>in context.</em></h2>
        <div className="gc-tools">
          <div><strong>1,000+</strong><h3>Indian and US stocks</h3>
            <p>Compare valuation, profitability and debt. See sector averages for price-to-earnings and price-to-book ratios.</p></div>
          <div><strong>60+</strong><h3>Screener metrics</h3>
            <p>Start with one of ten ready-made screens. With Pro, set your own filters and review institutional and insider holdings.</p></div>
          <div><strong>200</strong><h3>Stocks in Portfolio Watch</h3>
            <p>Track up to 200 stocks with Pro. Once a day after market close, review changes in the app with a date and source for each alert.</p></div>
        </div>
        <div className="gc-actions">
          <a className="gc-cta" href={APP_SIGNUP_URL}>Start free <span aria-hidden="true">↗</span></a>
          <Link href="/pricing">Compare plans <span aria-hidden="true">→</span></Link>
        </div>
        <p className="gc-terms">Pro costs {PRICES.monthly} a month or {PRICES.yearly} a year. Also available on <a href={PLAY_STORE_URL}>Android</a>.</p>
        <SebiDisclaimer className="gc-notice" />
      </section>
    </main>
  )
}
