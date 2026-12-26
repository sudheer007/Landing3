import Link from 'next/link'
import { MemoVolume } from '@/components/memo-volume'
import { MemoReview } from '@/components/memo-review'
import { SebiDisclaimer } from '@/components/sebi-disclaimer'
import { CONTACT_EMAIL, APP_SIGNUP_URL } from '@/lib/site'

const pilot = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Pilot for our equity research team') +
  '&body=' + encodeURIComponent('We’d like to discuss a pilot.\n\nFirm: \nCompanies we cover: \nHow we update our research today: ')

const steps = [
  ['Read the original memo.', 'An analyst marks the assumptions worth following. Each one keeps its original wording, date, reporting period and definition.'],
  ['Check each new filing.', 'AI finds the passages that address those assumptions. The software checks units, currencies and periods before comparing figures. Ambiguous matches go to the analyst.'],
  ['Keep the review history.', 'The analyst sees a proposed edit beside its source. Accepted changes and the reasons behind them stay with the company, even when coverage changes hands.'],
]

export default function Home() {
  return (
    <main className="mv">
      <section className="mv-width mv-hero">
        <div className="mv-intro">
          <p className="mv-over mv-eyebrow">AI for equity research teams</p>
          <h1>The <em>living</em><br />investment memo.</h1>
          <p className="mv-lead">We’re building AI that checks the assumptions in your investment memos against new company filings and drafts updates for your team to review.</p>
          <div className="mv-actions">
            <a className="mv-button" href="#demo">Try the prototype <span aria-hidden="true">↓</span></a>
            <a className="mv-link" href="#approach">Our approach <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <MemoVolume />
      </section>
      <div className="mv-ribbon">
        <a className="mv-width" href="#demo">
          <span className="mv-over">Research case &nbsp; / &nbsp; 001</span>
          <span>Infosys beat its original forecast and missed its last. <em>Which one did your team use?</em></span>
          <span aria-hidden="true">↘</span>
        </a>
      </div>
      <MemoReview />
      <section className="mv-width mv-method" id="approach">
        <div className="mv-sub"><span>02 / Our approach</span><span>Product roadmap</span></div>
        <div className="mv-split">
          <div>
            <h2>What changed<br />since we invested?</h2>
            <p>The next analyst to cover a company should be able to reconstruct the original argument, the evidence behind it and every revision since.</p>
          </div>
          <ol>{steps.map(([title, copy], index) => (
            <li key={title}><span className="mv-over">0{index + 1}</span><div><h3>{title}</h3><p>{copy}</p></div></li>
          ))}</ol>
        </div>
      </section>
      <section className="mv-letter">
        <div className="mv-width">
          <div className="mv-sub"><span>03 / From the founders</span><span>Why Graycommit</span></div>
          <div className="mv-split">
            <h2>One figure can change a dozen memos.</h2>
            <div>
              <p>As founders, we bring finance and AI engineering to the same problem. Finance tells us why a quarterly margin can’t settle a full-year assumption. Engineering lets us trace that assumption across years of research.</p>
              <p>We started with a company’s guidance. Our goal is to let a team open any new filing and see every paragraph in its research that needs another look, who wrote it and what they knew then.</p>
              <p className="mv-sign">The founders of Graycommit</p>
            </div>
          </div>
        </div>
      </section>
      <section className="mv-dark" id="pilot">
        <div className="mv-width">
          <div className="mv-sub"><span>04 / Work with us</span><span>Founding research partners</span></div>
          <h2>One team. One earnings season.</h2>
          <p>We’re looking for equity research teams covering Indian listed companies. Pick five companies and a past earnings cycle. Together, we’ll measure review time, missed changes and how many proposed edits your analysts accept.</p>
          <a href={pilot} className="mv-button">Discuss a pilot <span aria-hidden="true">↗</span></a>
          <a className="mv-mail" href={pilot}>{CONTACT_EMAIL}</a>
        </div>
      </section>
      <section className="mv-width mv-go" id="features">
        <div>
          <p className="mv-over mv-eyebrow">Available today · For individual investors</p>
          <h2>Graycommit Go</h2>
          <p>Screen Indian and US stocks, compare sector peers and explore company fundamentals. With Pro, Portfolio Watch lists changes in the app once a day after market close, with dates and sources.</p>
        </div>
        <div>
          <div className="mv-actions">
            <a className="mv-button" href={APP_SIGNUP_URL}>Start free <span aria-hidden="true">↗</span></a>
            <Link className="mv-link" href="/pricing">View pricing <span aria-hidden="true">→</span></Link>
          </div>
          <SebiDisclaimer className="mv-notice" />
        </div>
      </section>
    </main>
  )
}
