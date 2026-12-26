import assert from 'node:assert/strict'
import test from 'node:test'
import { classify, topics } from '../filing-topics'

test('each Research Lab example maps to its displayed topic', () => {
  for (const topic of topics) assert.equal(classify(topic.sample), topic)
})

test('classifies short company headlines', () => {
  assert.equal(classify('Quarterly results announced')?.label, 'Earnings')
  assert.equal(classify('BANK DECLARES DIVIDEND')?.label, 'Dividend')
  assert.equal(classify('Promoter reduces stake')?.label, 'Ownership')
  assert.equal(classify('Stock split announced')?.label, 'Share capital')
})

test('does not force a topic from generic or unrelated words', () => {
  for (const headline of ['', 'Shareholder meeting scheduled', 'Share price rises', 'CEO resigns']) {
    assert.equal(classify(headline), null)
  }
})
