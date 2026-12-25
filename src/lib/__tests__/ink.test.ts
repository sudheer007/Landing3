import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { line, on, ring, scrawl, toPath, under } from '../pen/ink'

describe('lines the pen draws', () => {
  it('are followed at an even speed, whatever the spacing of their points', () => {
    const bent = line([[0, 0], [1, 0], [10, 0], [10, 30]])
    assert.deepEqual(bent.far, [0, 1, 10, 40])
    assert.deepEqual([on(bent, 0), on(bent, 0.125), on(bent, 0.625), on(bent, 1)], [[0, 0], [5, 0], [10, 15], [10, 30]])
  })

  it('stop at their ends', () => {
    const flat = line([[2, 2], [4, 2]])
    assert.deepEqual([on(flat, -1), on(flat, 3)], [[2, 2], [4, 2]])
  })

  it('stand still when they have no length', () => {
    assert.deepEqual(on(line([[3, 3], [3, 3]]), 0.5), [3, 3])
  })

  it('stay where they were asked to be', () => {
    const row = scrawl(100, 400, 200, 40)
    const [first, last] = [row.points[0], row.points[row.points.length - 1]]
    assert.ok(Math.abs(first[0] - 100) < 1 && last[0] >= 400 && last[0] < 440)
    for (const [, y] of row.points) assert.ok(y <= 200.001 && y >= 159.999)
    const words = under(50, 80, 120).points
    assert.deepEqual([words[0], words[words.length - 1][0]], [[50, 80], 170])
    const around = ring(0, 0, 100, 100).points
    for (const edge of [Math.min(...around.map((p) => p[0])), Math.min(...around.map((p) => p[1]))]) assert.ok(edge < 0)
  })

  it('become SVG paths', () => {
    assert.equal(toPath(line([[0, 0], [1.25, 2]])), 'M0.0 0.0L1.3 2.0')
  })
})
