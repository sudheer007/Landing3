'use client'

import { useState } from 'react'
import { history, actual, exportNote, range, percent, finding, compare } from '@/lib/memo'

// All periods have the same denominator. The plot axis is 0% to 6%.
const coordinate = (bp: number) => (bp / 600 * 100) + '%'

export function MemoReview() {
  const [index, select] = useState(0)
  const [comments, setComments] = useState<string[]>(history.map(() => ''))
  const entry = history[index]
  const save = () => {
    const file = new Blob([exportNote(entry, comments[index])], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'Graycommit-Infosys-FY25-' + entry.label + '.md'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }
  return (
    <section className="mv-review" id="demo">
      <div className="mv-width">
        <div className="mv-sub"><span>01 / Interactive prototype</span><span>Infosys Ltd. · FY25</span></div>
        <div className="mv-case">
          <h2>Did Infosys meet<br />its guidance?</h2>
          <p>It depends on when you wrote the memo. Choose a date to compare the forecast your team saw then with the result Infosys reported in April 2025.</p>
        </div>
        <div className="mv-sheet">
          <div className="mv-plot">
            <p className="mv-over">01 &nbsp; Select a memo date</p>
            <h3>FY25 revenue growth</h3>
            <p className="mv-unit">Constant currency · Management guidance</p>
            <div className="mv-chart" role="group" aria-label="Choose a dated forecast">
              <div className="mv-axis" aria-hidden="true">
                <div><span style={{left: coordinate(actual.value)}}>4.2% actual</span></div>
              </div>
              {history.map((item, i) => (
                <button key={item.date} aria-pressed={i === index} onClick={() => select(i)}>
                  <span>{item.date}</span>
                  <span className="mv-track" aria-hidden="true">
                    <i style={{ left: coordinate(item.low), width: coordinate(item.high - item.low) }} />
                    <b style={{left: coordinate(actual.value)}} />
                  </span>
                  <span>{range(item)}</span>
                </button>
              ))}
            </div>
            <p className="mv-caption">Each bar shows the range published on that date. The orange line marks the final result.</p>
          </div>
          <div className="mv-detail">
            <p className="mv-over">02 &nbsp; Review the change</p>
            <div aria-live="polite">
              <div className="mv-diff" key={entry.date}>
                <p className="mv-unit">Sample assumption · {entry.date}</p>
                <p className="mv-quote">“Full-year growth will land within management’s {range(entry)} range.”</p>
                <div className="mv-line" />
                <p className="mv-unit">Reported {actual.date}</p>
                <strong>{percent(actual.value)} <span>{compare(entry)}</span></strong>
                <p>{finding(entry)}</p>
                <div className="mv-sources">
                  <a href={entry.url} target="_blank" rel="noopener noreferrer">Guidance ↗</a>
                  <a href={actual.url} target="_blank" rel="noopener noreferrer">Results ↗</a>
                </div>
              </div>
            </div>
          </div>
          <div className="mv-note">
            <div>
              <label htmlFor="comment" className="mv-over">03 &nbsp; Add your review</label>
              <textarea id="comment" rows={2} maxLength={1200} value={comments[index]}
                onChange={event => setComments(comments.map((old, i) => i === index ? event.target.value : old))}
                placeholder="What would you ask management next?" />
            </div>
            <button className="mv-button" onClick={save}>Export memo <span aria-hidden="true">↓</span></button>
          </div>
        </div>
        <div className="mv-footnote">
          <p>Historical example using five Infosys releases. The memo is illustrative. This demo uses fixed data and arithmetic. One basis point (bp) is 0.01 percentage points.</p>
          <p>Each date has its own note. Notes stay in this tab until you leave. Export to keep a copy with all five sources.</p>
        </div>
      </div>
    </section>
  )
}
