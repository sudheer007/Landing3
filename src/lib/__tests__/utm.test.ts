import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { UTM_STORAGE_KEY, UTM_TTL_MS, readUtm, rememberUtm, storedUtm, withUtm } from '../utm'

const T0 = Date.UTC(2026, 11, 17, 4, 0)
const DAY = 24 * 60 * 60 * 1000
const WA = '?utm_source=whatsapp&utm_medium=dm&utm_campaign=dec26'
const SIGNUP = 'https://markets.graycommit.com/login'

function fakeStore() {
  const map = new Map<string, string>()
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  }
}

describe('readUtm', () => {
  it('reads the three tags and needs utm_source', () => {
    assert.deepEqual(readUtm(WA), { utm_source: 'whatsapp', utm_medium: 'dm', utm_campaign: 'dec26' })
    assert.deepEqual(readUtm('?utm_source=linkedin'), { utm_source: 'linkedin' })
    assert.equal(readUtm('?utm_medium=dm'), null)
    assert.equal(readUtm(''), null)
  })

  it('drops values that are not plain short words', () => {
    assert.equal(readUtm('?utm_source=%3Cscript%3E'), null)
    assert.deepEqual(readUtm('?utm_source=reddit&utm_medium=' + 'x'.repeat(65)), { utm_source: 'reddit' })
  })
})

describe('withUtm', () => {
  const utm = readUtm(WA)

  it('adds the tags to app links, keeping their own query', () => {
    assert.equal(withUtm(SIGNUP, utm), `${SIGNUP}?utm_source=whatsapp&utm_medium=dm&utm_campaign=dec26`)
    assert.equal(
      withUtm(`${SIGNUP}?next=subscribe&plan=premium_yearly`, utm),
      `${SIGNUP}?next=subscribe&plan=premium_yearly&utm_source=whatsapp&utm_medium=dm&utm_campaign=dec26`,
    )
    assert.equal(withUtm('https://markets.graycommit.com', utm), 'https://markets.graycommit.com/?utm_source=whatsapp&utm_medium=dm&utm_campaign=dec26')
  })

  it('leaves other links, already-tagged links and untagged visits alone', () => {
    const play = 'https://play.google.com/store/apps/details?id=com.graycommit.markets'
    assert.equal(withUtm(play, utm), play)
    assert.equal(withUtm('https://graycommit.com/pricing', utm), 'https://graycommit.com/pricing')
    assert.equal(withUtm('https://markets.graycommit.com.evil.example/login', utm), 'https://markets.graycommit.com.evil.example/login')
    assert.equal(withUtm(`${SIGNUP}?utm_source=x`, utm), `${SIGNUP}?utm_source=x`)
    assert.equal(withUtm(SIGNUP, null), SIGNUP)
    assert.equal(withUtm('/pricing', utm), '/pricing')
  })
})

describe('rememberUtm (first touch, 30 days)', () => {
  it('keeps the first tagged visit across pages and later tagged visits', () => {
    const store = fakeStore()
    rememberUtm(WA, T0, store)
    assert.equal(rememberUtm('', T0 + DAY, store)?.utm_source, 'whatsapp') // moved on to /pricing
    assert.equal(rememberUtm('?utm_source=linkedin', T0 + 2 * DAY, store)?.utm_source, 'whatsapp')
  })

  it('ignores untagged visits', () => {
    const store = fakeStore()
    assert.equal(rememberUtm('', T0, store), null)
    assert.equal(store.map.size, 0)
  })

  it('expires after 30 days and distrusts tampered records', () => {
    const store = fakeStore()
    rememberUtm(WA, T0, store)
    assert.equal(storedUtm(T0 + UTM_TTL_MS, store)?.utm_source, 'whatsapp')
    assert.equal(storedUtm(T0 + UTM_TTL_MS + 1, store), null)
    assert.equal(store.map.size, 0)
    store.setItem(UTM_STORAGE_KEY, '{oops')
    assert.equal(storedUtm(T0, store), null)
    store.setItem(UTM_STORAGE_KEY, JSON.stringify({ utm: { utm_source: '<b>' }, at: T0 }))
    assert.equal(storedUtm(T0, store), null)
  })

  it('still carries the tags for this page without storage', () => {
    assert.equal(rememberUtm(WA, T0, null)?.utm_source, 'whatsapp')
  })
})
