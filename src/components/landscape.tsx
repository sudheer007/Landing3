'use client'

import { useEffect, useRef, useState } from 'react'
import { MarketTerrain } from './market-terrain'

const lenses = [
  { title: 'Fundamentals', question: 'Where does profit come from?', tags: ['Revenue', 'Earnings', 'Margins'] },
  { title: 'Ownership', question: 'Who owns the business?', tags: ['Institutions', 'Insiders', 'Shareholding'] },
  { title: 'Valuation', question: 'How do its peers compare?', tags: ['Sector P/E', 'Price to book', 'Peer group'] },
]

export function Landscape() {
  const [lens, setLens] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(true)
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setPlaying(!preference.matches)
    onChange()
    preference.addEventListener('change', onChange)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(section.current!)
    return () => {
      preference.removeEventListener('change', onChange)
      observer.disconnect()
    }
  }, [])
  const moving = playing && visible
  return (
    <section className="gc-hero" ref={section} aria-label="Wealth intelligence" data-playing={moving}>
      <div className="gc-visual" aria-hidden="true">
        <div className="gc-grid" />
        <MarketTerrain moving={moving} />
        <div className="gc-pins" key={lens}>
          {lenses[lens].tags.map((tag, i) =>
            <span className={`gc-pin gc-p${i}`} key={tag}><b>{tag}</b><i /></span>)}
        </div>
      </div>
      <div className="gc-wrap gc-stage">
        <div className="gc-intro">
          <p className="gc-kicker">Wealth intelligence</p>
          <h1>A clearer view<br />of <em>your wealth.</em></h1>
          <p className="gc-body">Graycommit combines AI with equity research to help you understand what changed in the companies you own.</p>
          <div className="gc-actions">
            <a className="gc-cta" href="#approach">Our approach
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none">
                <path d="M10 2v15m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </a>
            <a href="#lab">Try the research lab <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="gc-lenses" role="group" aria-label="Research perspectives">
          {lenses.map(({ title, question }, i) => (
            <button key={title} aria-pressed={lens === i} onClick={() => setLens(i)}>
              <span className="gc-mono">0{i + 1}</span><span>{title}<small>{question}</small></span>
              {lens === i && <span key={lens} className="gc-progress"
                onAnimationEnd={() => setLens((i + 1) % lenses.length)} />}
              <span className="gc-sr">{lenses[i].tags.join(', ')}</span>
            </button>
          ))}
          <button className="gc-pause" aria-label={playing ? 'Pause animation' : 'Play animation'}
            onClick={() => setPlaying(!playing)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M4 2h2.7v12H4zm5.3 0H12v12H9.3z" /> : <path d="M4 2 14 8 4 14Z" />}
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
