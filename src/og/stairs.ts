import { hatch, path, point, text, type Point } from '@understudy-build/figure'
import type { Image } from './image'
import { mix, step, swing } from './pass'
import { bracket, line } from './shapes'

// The post's plan as a flight of stairs in section, one tread per subject.
const levels = [
  { name: 'Beginner', treads: ['HTML & CSS', 'JavaScript'] },
  { name: 'Intermediate', treads: ['React', 'Node.js', 'Databases'] },
  { name: 'Advanced', treads: ['TypeScript'] },
]
const treads = levels.flatMap((level) => level.treads)
const [run, rise] = [104, 38]
const landing = 84
const top = -treads.length * rise
const end = treads.length * run + landing

const profile: Point[] = [
  [0, 0],
  ...treads.flatMap((_, i): Point[] => [
    [i * run, -(i + 1) * rise],
    [(i + 1) * run, -(i + 1) * rise],
  ]),
  [end, top],
]
const pole = end - 34
const size = { 'font-size': 15 }
// The climber's stops: the ground, the middle of each tread, then the foot of the flag.
const stops: Point[] = [
  [-14, 0],
  ...treads.map((_, i): Point => [(i + 0.5) * run, -(i + 1) * rise]),
  [pole - 22, top],
]
const body = 5

export const stairs: Image = {
  label:
    'A flight of stairs. The beginner treads are HTML and CSS, then JavaScript. The intermediate ones are React, Node.js and databases. TypeScript is the advanced one, and a flag at the top marks the first job.',
  seconds: 7,
  marks: (progress) => {
    // A learner hops up a tread at a time, and its subject lights while they stand on it.
    const climb = (progress - 0.06) / 0.82
    const { index: hop, part } = step(climb, stops.length - 1)
    const [[x1, y1], [x2, y2]] = [stops[hop], stops[hop + 1]]
    const leap = Math.min(1, part / 0.6)
    const at: Point = [
      mix([x1, x2], leap),
      mix([y1, y2], leap) - 22 * 4 * leap * (1 - leap) - body - 1.5,
    ]
    const standing = climb > 0 && leap === 1 ? hop : -1
    return [
      hatch(line([...profile, [end, 0]]) + 'Z', { pitch: 8, opacity: 0.3 }),
      path(line(profile), { strokeWidth: 2 }),
      path(`M-24 0H${end}`, { strokeWidth: 1.4 }),
      ...treads.map((tread, i) =>
        text(tread, {
          at: [(i + 0.5) * run, -(i + 1) * rise - 18],
          tone: i === standing ? 'accent' : 'ink',
          attrs: size,
        }),
      ),
      ...levels.flatMap(({ name, treads: own }, i) => {
        const before = levels.slice(0, i).flatMap((level) => level.treads).length
        return bracket([before * run + 5, 0], {
          to: (before + own.length) * run - 5,
          label: name,
          tone: 'muted',
          attrs: size,
        })
      }),
      path(`M${pole} ${top}v-62`, { tone: 'accent', strokeWidth: 2 }),
      path(`M${pole} ${top - 62}l34 11l-34 11Z`, {
        tone: 'accent',
        fill: 'var(--fig-accent)',
        strokeWidth: 1.5,
      }),
      text('First job', {
        at: [pole, top - 82],
        tone: 'accent',
        attrs: { 'font-size': 17 },
      }),
      point(at, {
        radius: body,
        tone: 'accent',
        opacity: swing(progress, [0.02, 0.06, 0.93, 0.98]),
      }),
    ]
  },
}
