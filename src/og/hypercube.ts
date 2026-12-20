import { path, point, text, type Mark, type Point } from '@understudy-build/figure'
import type { Image } from './image'
import { mix, step, swing } from './pass'
import { ring } from './shapes'

// The four booleans of the post's payment flow. Each one is an axis of the cube.
const flags = ['isPaying', 'isConfirming', 'isRedirecting', 'isCancelled']
const axes: Point[] = [
  [-130, -50],
  [-45, -95],
  [45, -95],
  [130, -50],
]
// The states the flow means to have, as the set of flags that are true.
const states = [
  { name: 'idle', bits: 0b0000 },
  { name: 'paying', bits: 0b0001 },
  { name: 'confirming', bits: 0b0010 },
  { name: 'redirecting', bits: 0b0100 },
]
const combinations = 2 ** flags.length

const legal = (bits: number) => states.findIndex((state) => state.bits === bits)
const corner = (bits: number): Point =>
  axes.reduce<Point>(
    ([x, y], [dx, dy], i) => (bits & (1 << i) ? [x + dx, y + dy] : [x, y]),
    [0, 0],
  )
const badge = 12
// An edge stops at the rim of a state's badge, so no line runs under its number.
function line(from: number, to: number) {
  const [ax, ay] = corner(from)
  const [bx, by] = corner(to)
  const length = Math.hypot(bx - ax, by - ay)
  const trim = (bits: number) => (legal(bits) < 0 ? 0 : badge / length)
  const at = (t: number) => `${ax + (bx - ax) * t} ${ay + (by - ay) * t}`
  return `M${at(trim(from))}L${at(1 - trim(to))}`
}

// An edge joins two combinations one flag apart.
const edges: [number, number][] = []
for (let bits = 0; bits < combinations; bits++)
  for (let i = 0; i < flags.length; i++)
    if (!(bits & (1 << i))) edges.push([bits, bits | (1 << i)])
const reached = ([from, to]: [number, number]) => legal(from) >= 0 && legal(to) >= 0

const ink = 'var(--accent-ink)'
const numbered = (at: Point, n: number): Mark[] => [
  point(at, { radius: badge, tone: 'accent' }),
  text(String(n), { at, fill: ink, attrs: { 'font-size': 14 } }),
]

const legend = 262
const rows = states.map((_, i) => -252 + i * 48)
const halo = (at: Point, opacity: number) =>
  path(ring(at, badge + 6), { tone: 'accent', strokeWidth: 2, opacity })

export const hypercube: Image = {
  label: `Four booleans span the ${combinations} corners of a hypercube. The payment flow means only ${states.length} of them: ${states.map((state) => state.name).join(', ')}. The other ${combinations - states.length} are impossible states.`,
  seconds: 6,
  marks: (progress) => {
    // The flow leaves idle for each of its other states in turn and comes back. A ring follows
    // it on the cube, and marks the state it is in on the legend.
    const { index, part } = step(progress, states.length - 1)
    const away = swing(part, [0.12, 0.4, 0.62, 0.9])
    const [fromX, fromY] = corner(states[0].bits)
    const [toX, toY] = corner(states[index + 1].bits)
    const shown = swing(progress, [0, 0.03, 0.97, 1])
    return [
      path(
        edges
          .filter((edge) => !reached(edge))
          .map(([a, b]) => line(a, b))
          .join(''),
        { tone: 'muted', opacity: 0.45 },
      ),
      path(
        edges
          .filter(reached)
          .map(([a, b]) => line(a, b))
          .join(''),
        {
          tone: 'accent',
          strokeWidth: 2,
        },
      ),
      ...Array.from({ length: combinations }, (_, bits) =>
        legal(bits) < 0
          ? [point(corner(bits), { radius: 5, tone: 'muted', open: true })]
          : numbered(corner(bits), legal(bits) + 1),
      ).flat(),
      ...states.flatMap(({ name }, i) => [
        ...numbered([legend, rows[i]], i + 1),
        text(name, {
          at: [legend + 26, rows[i]],
          tone: 'accent',
          attrs: { 'text-anchor': 'start', 'font-size': 17 },
        }),
      ]),
      point([legend, -40], { radius: 5, tone: 'muted', open: true }),
      text(`${combinations - states.length} impossible states`, {
        at: [legend + 26, -40],
        tone: 'muted',
        attrs: { 'text-anchor': 'start', 'font-size': 17 },
      }),
      // No ring on the still, so the still keeps its frame.
      ...(shown
        ? [
            halo([mix([fromX, toX], away), mix([fromY, toY], away)], shown),
            halo([legend, rows[away > 0.5 ? index + 1 : 0]], shown),
          ]
        : []),
    ]
  },
}
