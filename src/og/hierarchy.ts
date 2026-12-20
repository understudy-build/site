import {
  guide,
  path,
  point,
  projection,
  text,
  type Mark,
  type Point,
} from '@understudy-build/figure'
import type { Image } from './image'
import { phase } from './pass'

// Cheapest first, as the post orders them.
const layers = [
  { name: 'Foundations', cost: 'Built once' },
  { name: 'Deterministic checks', cost: 'Seconds' },
  { name: 'Context', cost: 'Tokens' },
  { name: 'Agentic verification', cost: 'Minutes' },
  { name: 'Human review', cost: 'Hours' },
]

const project = projection({
  origin: [144, 260],
  x: [1, -0.36],
  y: [1, 0.36],
  z: [0, -1],
})
const ink = 'var(--fig-ink)'
// The cheapest layer carries the accent. Its number sits on a filled badge.
const cheapest = {
  tone: 'accent',
  weight: 2,
  side: 'var(--fig-accent)',
  lines: 0.65,
  dot: 4,
  digit: 'var(--accent-ink)',
  filled: true,
} as const
const rest = {
  tone: 'ink',
  weight: 1,
  side: 'var(--panel-2)',
  lines: 0.22,
  dot: 2.5,
  digit: ink,
  filled: false,
} as const
const cell = 16
const rise = 50
const callout = 332
const names = 358

function line(points: readonly Point[]) {
  return 'M' + points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')
}

/** A layer, and how much of the accent it holds, from 0 to 1. */
function layer(
  { name, cost }: (typeof layers)[number],
  { i, heat }: { i: number; heat: number },
): Mark[] {
  const size = 84 - cell * i
  const depth = size * 0.6
  const height = i * rise
  const [a, b, c, d] = (
    [
      [-size, -depth],
      [size, -depth],
      [size, depth],
      [-size, depth],
    ] as const
  ).map(([x, y]) => project([x, y, height]))
  const grid = []
  for (let x = cell - size; x < size; x += cell)
    grid.push(line([project([x, -depth, height]), project([x, depth, height])]))
  for (let y = cell - depth; y < depth; y += cell)
    grid.push(line([project([-size, y, height]), project([size, y, height])]))

  const row = 278 - 58 * i
  const thick = ([x, y]: Point): Point => [x, y + 5]
  const { tone, weight, side, lines, dot, digit, filled } = heat > 0.5 ? cheapest : rest
  return [
    path(line([a, d, c, thick(c), thick(d), thick(a)]) + 'Z', { tone, fill: side }),
    path(line([a, b, c, d]) + 'Z', {
      tone,
      fill: 'var(--fig-paper)',
      strokeWidth: weight,
    }),
    path(line([a, b, c, d]) + 'Z', {
      fill: cheapest.side,
      stroke: 'none',
      opacity: 0.16 * heat,
    }),
    path(grid.join(''), { tone, opacity: lines }),
    path(line([c, [282, c[1]], [callout - 24, row], [callout - 14, row]]), {
      tone,
      strokeWidth: weight,
    }),
    point(c, { radius: dot, tone }),
    point([callout, row], { radius: 13, tone, open: !filled }),
    text(String(i + 1), { at: [callout, row], fill: digit, attrs: { 'font-size': 15 } }),
    text(name, {
      at: [names, row - 8],
      tone,
      attrs: { 'font-size': 17, 'text-anchor': 'start' },
    }),
    text(cost, {
      at: [names, row + 12],
      tone: 'muted',
      attrs: { 'font-size': 12, 'text-anchor': 'start' },
    }),
  ]
}

const base = 84
const tip = base - cell * (layers.length - 1)
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const

export const hierarchy: Image = {
  label:
    'Five stacked layers narrow from Foundations at the base, through deterministic checks, context and agentic verification, to human review at the tip.',
  seconds: 7,
  marks: (progress) => {
    // The accent climbs a layer at a time to the dearest check, then drops back to the cheapest.
    const climbs = layers
      .slice(1)
      .map((_, k) => phase(progress, [0.1 + k * 0.17, 0.18 + k * 0.17]))
    const level =
      climbs.reduce((sum, climb) => sum + climb, 0) -
      climbs.length * phase(progress, [0.86, 0.96])
    return [
      guide([144, 4], { to: [144, 320], dashed: true }),
      ...corners.map(([x, y]) =>
        guide(project([x * base, y * base * 0.6, 0]), {
          to: project([x * tip, y * tip * 0.6, (layers.length - 1) * rise]),
          dashed: true,
        }),
      ),
      ...layers.flatMap((each, i) =>
        layer(each, { i, heat: Math.max(0, 1 - Math.abs(level - i)) }),
      ),
    ]
  },
}
