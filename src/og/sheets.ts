import { path, projection, text, type Mark, type Point } from '@understudy-build/figure'
import type { Image } from './png'
import { line } from './shapes'

// The post's benchmark as two piles of objects, as tall as the time each
// approach takes: 2.43 ms against 0.322 ms for a page of 1,000 boxes.
const times = { pure: 2.43, mutable: 0.322 }
// The mutable approach fills two objects, styles and media, so two sheets
// stand for its time and the pure pile is drawn to the same scale.
const pair = 2
const gap = 11
const [wide, deep] = [70, 50]
const apart = 170

function pile(x: number, count: number, accent: boolean): Mark[] {
  const project = projection({ origin: [x, 0], x: [1, -0.36], y: [1, 0.36], z: [0, -1] })
  const tone = accent ? 'accent' : 'ink'
  return Array.from({ length: count }, (_, i) => {
    const z = i * gap
    const [a, b, c, d] = (
      [
        [-wide, -deep],
        [wide, -deep],
        [wide, deep],
        [-wide, deep],
      ] as const
    ).map(([u, v]) => project([u, v, z]))
    const drop = ([px, py]: Point): Point => [px, py + 3]
    const last = i === count - 1
    return [
      path(line([a, d, c, drop(c), drop(d), drop(a)]) + 'Z', {
        tone,
        fill: accent ? 'var(--fig-accent)' : '#212121',
      }),
      path(line([a, b, c, d]) + 'Z', {
        tone,
        fill: 'var(--fig-paper)',
        strokeWidth: last ? 1.6 : 1,
      }),
      ...(last
        ? [
            path(line([a, b, c, d]) + 'Z', {
              fill: accent ? 'var(--fig-accent)' : 'var(--fig-ink)',
              stroke: 'none',
              opacity: accent ? 0.2 : 0.05,
            }),
            path(
              [-26, -6, 14]
                .map((v, row) =>
                  line([project([-52, v, z]), project([row === 2 ? 4 : 52, v, z])]),
                )
                .join(''),
              { tone, opacity: 0.7, strokeWidth: 1.5 },
            ),
          ]
        : []),
    ]
  }).flat()
}

const copies = Math.round((times.pure / times.mutable) * pair)
const name = { 'font-size': 19 }
const time = { 'font-size': 15 }

export const sheets: Image = {
  label: `Two piles of objects. The immutable approach copies its styles object on every step and takes ${times.pure} ms for a page of 1,000 boxes. The mutable one fills two objects in place and takes ${times.mutable} ms.`,
  marks: [
    ...pile(-apart, copies, false),
    ...pile(apart, pair, true),
    text('Immutable', { at: [-apart, 84], attrs: name }),
    text(`${times.pure} ms`, { at: [-apart, 110], tone: 'muted', attrs: time }),
    text('Mutable', { at: [apart, 84], tone: 'accent', attrs: name }),
    text(`${times.mutable} ms`, { at: [apart, 110], tone: 'muted', attrs: time }),
    text('main thread time, 1,000 boxes', {
      at: [0, 146],
      tone: 'muted',
      attrs: { 'font-size': 13 },
    }),
  ],
}
