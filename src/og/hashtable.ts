import { guide, path, point, text, type Point } from '@understudy-build/figure'
import { buckets, cell, hash } from '~/components/demos/HashTable/buckets'
import type { Image } from './image'
import { mix, phase, step } from './pass'
import { box } from './shapes'

// The post's lookup figure, stopped on the key whose bucket holds a collision. The pass looks
// up the other keys in turn and comes back to it.
const keys = ['rat', 'dog', 'art']
const [key] = keys
const { index } = hash(key)
const lens: Point = [355, 126]
const glass = 96
const size = { 'font-size': 18 }

export const hashtable: Image = {
  label: `A grid of 64 buckets. The key ${key} hashes to bucket ${index}, which also holds ${buckets[
    index
  ]
    .map(([name]) => name)
    .filter((name) => name !== key)
    .join(' and ')}, so the lookup compares keys inside the bucket.`,
  seconds: 6,
  marks: (progress) => {
    const { index: turn, part } = step(progress, keys.length)
    const key = keys[turn]
    const { index, sum } = hash(key)
    const bucket = buckets[index]
    // The marker slides to the next key's bucket at the end of each lookup.
    const [x, y] = cell(index)
    const [nextX, nextY] = cell(hash(keys[(turn + 1) % keys.length]).index)
    const moved = phase(part, [0.72, 0.98])
    const at: Point = [mix([x, nextX], moved), mix([y, nextY], moved)]
    // The line stops at the lens, so it never runs under a row inside it.
    const reach = Math.hypot(lens[0] - at[0], lens[1] - at[1])
    const rim: Point = [
      mix([lens[0], at[0]], glass / reach),
      mix([lens[1], at[1]], glass / reach),
    ]
    return [
      path('M22 26H222V226H22Z'),
      ...Array.from({ length: 8 }, (_, i) => [
        guide(cell(i), { to: cell(i + 56) }),
        guide(cell(i * 8), { to: cell(i * 8 + 7) }),
      ]).flat(),
      ...buckets.map((held, i) =>
        point(cell(i), { open: !held.length, radius: 6, tone: 'muted' }),
      ),
      text('00 → 63', { at: [122, 248], tone: 'muted', attrs: size }),

      path(`M${at.join(' ')}L${rim.join(' ')}`, {
        tone: 'accent',
        strokeWidth: 2,
        attrs: { 'stroke-dasharray': '4 4' },
      }),
      point(at, { radius: 10, open: true, tone: 'accent', strokeWidth: 2 }),
      point(at, { radius: 6, tone: 'accent' }),
      point(lens, { radius: glass, open: true }),
      text(`#${index}`, { at: [lens[0], 56], tone: 'muted', attrs: size }),
      ...bucket.flatMap(([name, value], i) => {
        const y = lens[1] + (i - (bucket.length - 1) / 2) * 44
        const row = text(`${name} → ${value}`, { at: [lens[0], y], attrs: size })
        if (name !== key) return [row]
        const plate = box([lens[0] - 72, y - 19], [144, 38])
        return [
          path(plate, { fill: 'var(--fig-accent)', stroke: 'none', opacity: 0.22 }),
          path(plate, { tone: 'accent' }),
          row,
        ]
      }),
      text(`${sum} × 3 % ${buckets.length} = ${index}`, {
        at: [lens[0], 248],
        tone: 'muted',
        attrs: size,
      }),
    ]
  },
  logo: 56,
}
