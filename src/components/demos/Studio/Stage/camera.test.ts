import { describe, expect, it } from 'vitest'
import {
  add,
  camera,
  duration,
  fps,
  observer,
  sample,
  scale,
  tangent,
  type Point,
} from './camera'

function dot(a: Point, b: Point) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

describe('camera projection', () => {
  it.each(['Sweep', 'Spring'] as const)(
    'maps all four ground intersections to the film corners throughout %s',
    (shot) => {
      let largestError = 0
      for (let i = 0; i < duration[shot] * fps; i++) {
        const rig = camera(sample(shot, i))
        for (const [index, corner] of rig.footprint.entries()) {
          const delta = add(corner, scale(rig.eye, -1))
          const h = dot(delta, rig.forward) * tangent
          const u = (1 + dot(delta, rig.right) / ((h * 16) / 9)) / 2
          const v = (1 - dot(delta, rig.up) / h) / 2
          largestError = Math.max(
            largestError,
            Math.abs(corner[1]),
            Math.abs(u - [0, 1, 1, 0][index]),
            Math.abs(v - [0, 0, 1, 1][index]),
          )
        }
      }
      expect(largestError).toBeLessThan(1e-10)
    },
  )
  it('picks the same point on the page from either side of the rig', () => {
    for (const azimuth of [35, 180, -62, 275]) {
      const view = observer({ azimuth, elevation: 40 }, [0, 12, 8])
      const spot: Point = [-5, 0, 3]
      const [x, , z] = view.floor(view.project(spot))
      expect(x).toBeCloseTo(spot[0])
      expect(z).toBeCloseTo(spot[2])
    }
  })
})
