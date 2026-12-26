// Historical facts in basis points, from p. 1 of each linked issuer release.
// All observations refer to the same fiscal year and reporting basis.
const release = (period: string) =>
  'https://www.infosys.com/investors/reports-filings/quarterly-results/' + period + '/documents/ifrs-usd-press-release.pdf#page=1'

export const history = [
  { date: '18 Apr 2024', label: 'Original', low: 100, high: 300, url: release('2023-2024/q4') },
  { date: '18 Jul 2024', label: 'Q1', low: 300, high: 400, url: release('2024-2025/q1') },
  { date: '17 Oct 2024', label: 'Q2', low: 375, high: 450, url: release('2024-2025/q2') },
  { date: '16 Jan 2025', label: 'Q3', low: 450, high: 500, url: release('2024-2025/q3') },
]
export const actual = { date: '17 Apr 2025', value: 420, url: release('2024-2025/q4') }
export const metric = 'Infosys FY25 revenue growth in constant currency'
export type Forecast = typeof history[number]

export const percent = (bp: number) => (bp / 100).toFixed(bp % 10 === 0 ? 1 : 2) + '%'
export const range = (item: Forecast) => percent(item.low) + '–' + percent(item.high)

export function compare(item: Forecast, value = actual.value) {
  if (value > item.high) return (value - item.high) + ' bp above'
  if (value < item.low) return (item.low - value) + ' bp below'
  return 'Within range'
}

export function finding(item: Forecast) {
  const delta = compare(item)
  const position = delta === 'Within range' ? 'within' : delta
  return metric + ' was ' + percent(actual.value) + ', ' + position +
    ' the ' + range(item) + ' range published on ' + item.date + '.'
}

export function exportNote(item: Forecast, note: string) {
  return [
    '# Research note — Infosys FY25', '',
    'Original memo date: ' + item.date,
    'Assumption: FY25 constant-currency revenue growth will fall within management’s range of ' + range(item) + '.',
    '', '## Update on ' + actual.date, finding(item),
    '', '## Analyst note', note.trim() || 'No additional comment.',
    '', '## Evidence', ...history.map(h => '- ' + h.date + ' · ' + range(h) + ' · ' + h.url),
    '- ' + actual.date + ' · ' + percent(actual.value) + ' actual · ' + actual.url,
    '', 'Historical demonstration. No investment recommendation.',
  ].join('\n')
}
