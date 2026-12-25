import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { describe, it } from 'node:test'

import { DAYS, PROMPT, REASONS, TALK, WEEKS, WINNER } from '../example'
import { PLAYBOOKS } from '../playbooks'
import { LIGHTS, THINGS, VIEWS, pictureOf } from '../scenes'

const film = (path: string) => assert.ok(existsSync(`public/film/${path}`), `public/film/${path} is missing`)

describe('the made-up client', () => {
  it('has the twenty ads the page counts, each with its own picture', () => {
    const ads = REASONS.flatMap((r) => r.ads)
    assert.deepEqual([REASONS.length, new Set(ads.map((a) => a.line)).size, new Set(ads.map((a) => a.picture)).size], [5, 20, 20])
    for (const r of REASONS) assert.equal(r.ads.length, 4, r.reason)
    for (const a of ads) film(`ads/${String(a.picture).padStart(2, '0')}.webp`)
    assert.ok(REASONS[WINNER[0]].ads[WINNER[1]])
  })

  it('has the twenty posts the page counts: a week for each line worth keeping', () => {
    assert.equal(WEEKS.length, TALK.filter((t) => t.keep).length)
    assert.deepEqual([WEEKS.length, DAYS.length, new Set(WEEKS.flat()).size], [4, 5, 20])
    WEEKS.forEach((_, week) => film(`clips/${week}.webp`))
  })

  it('has a picture and a line for every sentence a visitor can make', () => {
    for (const t of THINGS) for (const l of LIGHTS) for (const v of VIEWS) film(pictureOf(t.id, l.id, v.id))
    assert.equal(new Set(THINGS.flatMap((t) => Object.values(t.lines))).size, THINGS.length * LIGHTS.length)
    const buyers = PLAYBOOKS[0].offer.buyers.map((b) => b.label)
    for (const t of THINGS) assert.ok(buyers.includes(t.buyer), t.buyer)
  })

  it('uses no figures, so nothing sounds like a result', () => {
    const words = [...PROMPT, ...REASONS.flatMap((r) => [r.reason, ...r.ads.map((a) => a.line)]), ...TALK.map((t) => t.said), ...WEEKS.flat(), ...THINGS.flatMap((t) => Object.values(t.lines))]
    for (const w of words) assert.doesNotMatch(w, /[\d%$₹]/)
  })
})
