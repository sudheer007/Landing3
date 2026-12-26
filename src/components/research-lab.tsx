'use client'

import { useState } from 'react'
import { classify, topics } from '@/lib/filing-topics'

export function ResearchLab() {
  const [text, setText] = useState(topics[0].sample)
  const [submitted, setSubmitted] = useState(text)
  const result = classify(submitted)
  const pending = submitted !== text

  return (
    <section className="gc-lab" id="lab">
      <div className="gc-wrap gc-section">
        <p className="gc-kicker">Research lab</p>
        <h2>From a headline to <em>a question.</em></h2>
        <div className="gc-demo">
          <form onSubmit={e => { e.preventDefault(); setSubmitted(text) }}>
            <label htmlFor="gc-headline">Try a public company headline</label>
            <textarea value={text} id="gc-headline" onChange={e => setText(e.target.value)}
              maxLength={240} rows={3} placeholder="Paste a short headline in English" />
            <div className="gc-samples">
              {topics.map(({ label, sample }) => (
                <button key={label} type="button" aria-pressed={text === sample}
                  onClick={() => { setText(sample); setSubmitted(sample) }}>{label}</button>
              ))}
            </div>
            <button className="gc-cta" disabled={!text.trim()} type="submit">Find a question <span aria-hidden="true">→</span></button>
          </form>
          <div className="gc-result" aria-live="polite">
            {pending ? <p>Choose “Find a question” to review this headline.</p> : result ?
              <div key={submitted}>
                <p className="gc-mono">Suggested topic · {result.label}</p>
                <h3>{result.question}</h3>
                <p>{result.check}</p>
                <p className="gc-source">Where to look</p>
                <p>{result.source}</p>
              </div> :
              <p>No clear match. Try a headline about earnings, dividends, ownership or a stock split.</p>}
          </div>
        </div>
        <details>
          <summary>How this AI demo works</summary>
          <p>A small text classifier runs in your browser. It compares words in the headline with four sets of examples and shows a question written for that topic. It can misclassify headlines. It doesn’t verify events or access your portfolio. Your input stays on this device.</p>
        </details>
      </div>
    </section>
  )
}
