import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { shapePoints, type ShapeName } from '../particles/shapes'

// The other shapes are drawn on a canvas, which Node doesn't have.
const MATHS: ShapeName[] = ['orb', 'dust', 'book', 'surface']
const COUNT = 6000

const xs = (points: Float32Array, upTo: number) => Array.from({ length: upTo }, (_, i) => points[i * 4])
const share = (list: number[]) => list.filter((x) => x > 0).length / list.length

describe('shapes', () => {
  it('fill the whole list with real numbers, the same on every visit', () => {
    for (const name of MATHS) {
      const points = shapePoints(name, COUNT)
      assert.equal(points.length, COUNT * 4)
      assert.ok(points.every(Number.isFinite), name)
      assert.deepEqual(points, shapePoints(name, COUNT), name)
    }
  })

  it('stay whole when a slow device draws only the first part', () => {
    for (const name of MATHS) {
      const points = shapePoints(name, COUNT)
      for (const part of [0.25, 0.5]) {
        const some = xs(points, COUNT * part)
        assert.ok(Math.abs(share(some) - share(xs(points, COUNT))) < 0.04, `${name}: ${part} leans to one side`)
      }
    }
  })
})
