import {
  group,
  guide,
  leader,
  path,
  point,
  scale,
  text,
  type Point,
} from '@understudy-build/figure'
import { levels, nodes, traversals } from '~/components/demos/Tree/walk'
import type { Image } from './image'
import { step } from './pass'

// The post's tree, four steps into the depth first walk.
const [{ order, title }] = traversals
const still = 4
// The walk goes on to the last node, then starts over and comes back to the still.
const steps = [
  ...order.slice(still - 1).map((_, i) => still + i),
  ...order.slice(0, still).map((_, i) => i + 1),
]
const note = { 'font-size': 17 }
const radius = 22

// Lines stop at the rim of a node, so none runs under its letter.
function trim([x1, y1]: Point, [x2, y2]: Point): [Point, Point] {
  const length = Math.hypot(x2 - x1, y2 - y1)
  const [dx, dy] = [((x2 - x1) / length) * radius, ((y2 - y1) / length) * radius]
  return [
    [x1 + dx, y1 + dy],
    [x2 - dx, y2 - dy],
  ]
}
const rule = (y: number) => {
  const stops = [56, ...nodes.filter(({ at }) => at[1] === y).map(({ at }) => at[0]), 472]
  return stops
    .slice(1)
    .map((x, i) => `M${stops[i] + (i ? radius : 0)} ${y}H${x - (x === 472 ? 0 : radius)}`)
    .join('')
}

export const tree: Image = {
  label: `A tree of seven nodes on three levels. A ${title.toLowerCase()} walk has visited ${order
    .slice(0, still)
    .map(({ name }) => name)
    .join(', ')}.`,
  seconds: 6,
  marks: (progress) => {
    const visited = order.slice(0, steps[step(progress, steps.length).index])
    const current = visited[visited.length - 1]
    return [
      text('depth', { at: [36, 17], tone: 'muted', attrs: note }),
      group(
        [
          scale({
            kind: 'linear',
            from: [0, 0],
            steps: (levels.length - 1) * 10,
            major: 10,
            length: levels[levels.length - 1] - levels[0],
          }),
        ],
        { transform: `translate(56 ${levels[0]}) rotate(90)`, opacity: 0.6 },
      ),
      ...levels.flatMap((y, depth) => [
        text(String(depth), { at: [27, y], tone: 'muted', attrs: { 'font-size': 18 } }),
        path(rule(y), {
          tone: 'muted',
          opacity: 0.5,
          attrs: { 'stroke-dasharray': '4 4' },
        }),
      ]),
      leader([280, 30], { to: [350, 16], label: 'root', tone: 'muted', attrs: note }),
      leader([115, 251], { to: [175, 280], label: 'leaf', tone: 'muted', attrs: note }),
      text(title, { at: [398, 281], tone: 'accent', attrs: note }),
      ...nodes.flatMap((parent) =>
        parent.children.map((child) => {
          const [from, to] = trim(parent.at, child.at)
          return visited.includes(child)
            ? path(`M${from.join(' ')}L${to.join(' ')}`, {
                tone: 'accent',
                strokeWidth: 3,
              })
            : guide(from, { to, tone: 'muted', opacity: 0.8, strokeWidth: 1.5 })
        }),
      ),
      ...nodes.flatMap((node) => [
        point(node.at, {
          radius,
          open: true,
          fill: node === current ? 'var(--fig-accent)' : 'var(--fig-paper)',
          tone: visited.includes(node) ? 'accent' : 'muted',
          strokeWidth: visited.includes(node) ? 2 : 1.5,
        }),
        text(node.name, {
          at: node.at,
          fill: node === current ? 'var(--accent-ink)' : 'var(--fig-ink)',
          attrs: { 'font-size': 21 },
        }),
      ]),
    ]
  },
}
