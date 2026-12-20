import { guide, path, point, text, type Point } from '@understudy-build/figure'
import { buckets, cell, hash } from '~/components/demos/HashTable/HashFigure'
import type { Image } from './png'
import { box } from './shapes'

// The post's lookup figure, stopped on the key whose bucket holds a collision.
const key = 'rat'
const { index, sum } = hash(key)
const bucket = buckets[index]
const lens: Point = [355, 126]
const size = { 'font-size': 18 }

export const hashtable: Image = {
  label: `A grid of 64 buckets. The key ${key} hashes to bucket ${index}, which also holds ${bucket
    .map(([name]) => name)
    .filter((name) => name !== key)
    .join(' and ')}, so the lookup compares keys inside the bucket.`,
  marks: [
    path('M22 26H222V226H22Z'),
    ...Array.from({ length: 8 }, (_, i) => [
      guide(cell(i), { to: cell(i + 56) }),
      guide(cell(i * 8), { to: cell(i * 8 + 7) }),
    ]).flat(),
    ...buckets.map((held, i) =>
      point(cell(i), { open: !held.length, radius: 6, tone: 'muted' }),
    ),
    text('00 → 63', { at: [122, 248], tone: 'muted', attrs: size }),

    path(`M${cell(index).join(' ')}L${lens.join(' ')}`, {
      tone: 'accent',
      strokeWidth: 2,
      attrs: { 'stroke-dasharray': '4 4' },
    }),
    point(cell(index), { radius: 10, open: true, tone: 'accent', strokeWidth: 2 }),
    point(cell(index), { radius: 6, tone: 'accent' }),
    point(lens, { radius: 96, open: true }),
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
  ],
  // Room on the left keeps the grid clear of the logo.
  viewBox: [-34, 12, 500, 250],
}
