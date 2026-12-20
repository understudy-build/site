import { group, type Mark, type Point } from '@understudy-build/figure'

const clamp = (t: number) => Math.max(0, Math.min(1, t))
const ease = (t: number) => t * t * (3 - 2 * t)

/** How far a step that runs between two moments of the pass has come, from 0 to 1, eased. */
export function phase(progress: number, [from, to]: readonly [number, number]) {
  return ease(clamp((progress - from) / (to - from)))
}

/** A step that goes out between the first two moments and comes back between the last two. */
export function swing(
  progress: number,
  [out, there, back, home]: readonly [number, number, number, number],
) {
  return phase(progress, [out, there]) - phase(progress, [back, home])
}

/** The pass cut into equal steps: the one a moment falls in, and how far through it. */
export function step(progress: number, count: number) {
  const at = clamp(progress) * count
  const index = Math.min(count - 1, Math.floor(at))
  return { index, part: at - index }
}

/** The value a share of the way from one number to another. */
export function mix([from, to]: readonly [number, number], share: number) {
  return from + (to - from) * share
}

/** The point a share of the way along a polyline, by length. */
export function along(points: readonly Point[], share: number): Point {
  const lengths = points
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
  let left = clamp(share) * lengths.reduce((a, b) => a + b, 0)
  const leg = lengths.findIndex((length) => (left -= length) <= 0)
  if (leg < 0) return points[points.length - 1]
  const [[x1, y1], [x2, y2]] = [points[leg], points[leg + 1]]
  const part = lengths[leg] ? 1 + left / lengths[leg] : 0
  return [mix([x1, x2], part), mix([y1, y2], part)]
}

/**
 * One drawing giving way to another by a share. The two add up as light, so the marks they
 * have in common hold steady instead of being drawn twice.
 */
export function dissolve([from, to]: readonly [Mark, Mark], share: number) {
  return group(
    [
      group([from], { opacity: 1 - share }),
      group([to], { opacity: share, class: 'mix-blend-plus-lighter' }),
    ],
    { class: 'isolate' },
  )
}
