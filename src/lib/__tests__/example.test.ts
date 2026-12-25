import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { DAYS, REASONS, WEEKS, WINNER } from '../example'

describe('the example', () => {
  it('has the twenty ads and twenty posts the page counts', () => {
    const ads = REASONS.flatMap((r) => r.ads.map((ad) => ad.line))
    const posts = WEEKS.flatMap((w) => w.posts)
    assert.deepEqual([REASONS.length, new Set(ads).size], [5, 20])
    assert.deepEqual([WEEKS.length, DAYS.length, new Set(posts).size], [4, 5, 20])
    for (const r of REASONS) assert.equal(r.ads.length, 4, r.id)
  })

  it('has a winner on the wall', () => {
    assert.ok(REASONS[WINNER[0]].ads[WINNER[1]])
  })
})
