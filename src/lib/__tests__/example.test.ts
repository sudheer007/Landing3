import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { describe, it } from 'node:test'

import { DAYS, PROMPT, REASONS, TALK, WEEKS, WINNER } from '../example'
import { ADS, PLAYBOOKS, playbook } from '../playbooks'
import { LIGHTS, THINGS, VIEWS, pictureOf } from '../scenes'
import { BEATS, FOCUS, MARKS, STEPS, T } from '../../components/story/beats'
import CURSOR from '../../components/story/cursor.json'
import { REELS } from '../../components/story/film'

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
    const buyers = playbook(ADS)!.offer.buyers.map((b) => b.label)
    for (const t of THINGS) assert.ok(buyers.includes(t.buyer), t.buyer)
  })

  it('uses no figures, so nothing sounds like a result', () => {
    const words = [...PROMPT, ...REASONS.flatMap((r) => [r.reason, ...r.ads.map((a) => a.line)]), ...TALK.map((t) => t.said), ...WEEKS.flat(), ...THINGS.flatMap((t) => Object.values(t.lines))]
    for (const w of words) assert.doesNotMatch(w, /[\d%$₹]/)
  })
})

describe('the story', () => {
  it('has content first, then ads', () => {
    assert.deepEqual(PLAYBOOKS.map((p) => p.short), ['Content', 'Ads'])
    assert.deepEqual(STEPS.map((s) => s.name), ['Idle', 'Content', 'Ads', 'Paid'])
    assert.ok(MARKS.content < MARKS.ads)
  })

  it('never goes back in time, and ends before the page moves on', () => {
    for (const [name, at] of Object.entries(T)) {
      const times = at.flat()
      times.forEach((t, i) => assert.ok(t >= 0 && t <= BEATS && (i === 0 || t >= times[i - 1]), `${name}: ${times}`))
    }
    STEPS.forEach(({ name, at }, i) => assert.ok(at[0] < at[1] && (i === 0 || at[0] >= STEPS[i - 1].at[1]), name))
    for (const t of [...Object.values(FOCUS), ...Object.values(MARKS)]) assert.ok(t >= 0 && t <= BEATS)
  })

  it('has every frame of the film, and knows where the robot’s cursor is in each', () => {
    for (const [reel, frames] of Object.entries(REELS)) for (let i = 0; i < frames; i++) film(`${reel}/${String(i).padStart(2, '0')}.webp`)
    for (const still of ['idle', 'awake', 'voice', 'final', 'lifted', 'edges', 'water', 'close', 'alone']) film(`${still}.webp`)
    assert.deepEqual([CURSOR.wake.length, CURSOR.lift.length], [REELS.wake, REELS.lift])
    for (const place of [CURSOR.idle, ...CURSOR.wake, ...CURSOR.lift]) {
      assert.equal(place.length, 5)
      for (const n of place.slice(0, 4)) assert.ok(n > 0 && n < 1, String(place))
    }
  })
})
