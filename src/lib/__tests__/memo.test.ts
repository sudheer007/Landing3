import { test } from 'node:test'
import assert from 'node:assert/strict'
import { actual, compare, exportNote, history } from '../memo'

test('the same result reads differently at each memo date', () => {
  assert.deepEqual(history.map(h => compare(h)),
    ['120 bp above', '20 bp above', 'Within range', '30 bp below'])
})

test('the boundaries of a range are inclusive', () => {
  for (const entry of history) {
    assert.equal(compare(entry, entry.low), 'Within range')
    assert.equal(compare(entry, entry.high), 'Within range')
  }
})

test('the exported note includes all sources and the analyst comment', () => {
  const doc = exportNote(history[2], 'Check the Q2 baseline.')
  for (const item of [...history, actual]) assert.ok(doc.includes(item.url))
  assert.ok(doc.includes('Check the Q2 baseline.'))
  assert.ok(doc.includes('3.75%–4.5%'))
})
