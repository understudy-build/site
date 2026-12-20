import { hatch, path, text, type Point } from '@understudy-build/figure'
import type { Image } from './png'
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

export const stairs: Image = {
  label:
    'A flight of stairs. The beginner treads are HTML and CSS, then JavaScript. The intermediate ones are React, Node.js and databases. TypeScript is the advanced one, and a flag at the top marks the first job.',
  marks: [
    hatch(line([...profile, [end, 0]]) + 'Z', { pitch: 8, opacity: 0.3 }),
    path(line(profile), { strokeWidth: 2 }),
    path(`M-24 0H${end}`, { strokeWidth: 1.4 }),
    ...treads.map((tread, i) =>
      text(tread, { at: [(i + 0.5) * run, -(i + 1) * rise - 18], attrs: size }),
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
  ],
}
