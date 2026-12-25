import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { EXAMPLE, firstMessage, money, sums } from '../offers'
import { PLAYBOOKS } from '../playbooks'

describe('sums', () => {
  it('takes the plan off the income', () => {
    const s = sums({ plan: 20, price: 150, jobs: 2, hours: 4 })
    assert.deepEqual([s.income, s.left, s.toCover, s.perHour], [300, 280, 1, 35])
  })

  it('rounds the number of jobs up', () => {
    assert.equal(sums({ plan: 200, price: 150, jobs: 1, hours: 1 }).toCover, 2)
  })

  it('has no answer without a price, and never divides by zero', () => {
    const s = sums({ plan: 20, price: 0, jobs: 2, hours: 0 })
    assert.deepEqual([s.left, s.toCover, s.perHour], [-20, null, null])
  })

  it('treats bad input as zero', () => {
    const s = sums({ plan: NaN, price: -5, jobs: Infinity, hours: 1 })
    assert.deepEqual([s.plan, s.income, s.left], [0, 0, 0])
  })

  it('reports the figures it counted, not the ones typed', () => {
    const s = sums({ plan: 20, price: 5e12, jobs: -3, hours: 1 })
    assert.deepEqual([s.price, s.jobs, s.left], [1e9, 0, -20])
  })
})

describe('money', () => {
  it('groups digits the way each currency does', () => {
    assert.equal(money(1234567, 'USD'), '$1,234,567')
    assert.equal(money(1234567, 'INR'), '₹12,34,567')
  })
  it('uses a minus sign before the currency', () => {
    assert.equal(money(-20, 'USD'), '−$20')
  })
})

const curly = (s: string) => s.replace(/'/g, '’')

describe('first messages', () => {
  it('are complete for every job and buyer', () => {
    for (const job of PLAYBOOKS) {
      assert.equal(job.offer.buyers.length, 4, job.slug)
      for (const buyer of job.offer.buyers) {
        const text = firstMessage(job, buyer, money(EXAMPLE.USD.price, 'USD'))
        assert.doesNotMatch(text, /[{}]|undefined/, `${job.slug} / ${buyer.label}`)
        assert.ok(text.includes(money(EXAMPLE.USD.price, 'USD')) && text.includes(curly(buyer.hook)) && text.includes(curly(buyer.input)))
        assert.doesNotMatch(text, / ,|,,|\.\.|  /, `${job.slug} / ${buyer.label}`)
      }
    }
  })
})
