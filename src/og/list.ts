import {
  arrow,
  group,
  guide,
  path,
  point,
  text,
  type Mark,
  type Point,
} from '@understudy-build/figure'
import type { Image } from './image'
import { along, phase, step } from './pass'

// The post's circular doubly linked list: next runs along the upper track and
// loops back over the top, prev along the lower track and back underneath.
const nodes = ['A', 'B', 'C']
const pitch = 144
const span = (nodes.length - 1) * pitch
const track = -10

// One pointer in its node's own coordinates, drawn for `next`. A half turn makes it `prev`.
function link(wraps: boolean, tone: 'accent' | 'muted'): Mark[] {
  const end = wraps ? -span - 46 : pitch - 46
  const route = wraps
    ? `M30 ${track}H64q16 0 16 -16V-50q0 -16 -16 -16H${-span - 64}q-16 0 -16 16V${track - 16}q0 16 16 16H${end}`
    : `M30 ${track}H${end}`
  const weight = tone === 'accent' ? 2.5 : 1.5
  return [
    point([30, track], { radius: 3.5, tone: tone === 'accent' ? 'accent' : 'ink' }),
    path(route, { tone, strokeWidth: weight }),
    arrow([end - 18, track], { to: [end, track], tone, strokeWidth: weight }),
  ]
}

// The corners a `next` pointer runs through, in its node's own coordinates.
const route = (wraps: boolean): Point[] =>
  wraps
    ? [
        [30, track],
        [80, track],
        [80, -66],
        [-span - 80, -66],
        [-span - 80, track],
        [-span - 46, track],
      ]
    : [
        [30, track],
        [pitch - 46, track],
      ]

const plain = { tone: 'ink', weight: 1.5, next: 'muted' } as const
const walked = { tone: 'accent', weight: 2.5, next: 'accent' } as const
const ends: Record<number, string> = { 0: 'HEAD', [nodes.length - 1]: 'TAIL' }
const offset = (index: number) => pitch * index - span / 2

/** A node, accented when the walk stands on it. */
function node(name: string, { index, here }: { index: number; here: boolean }): Mark {
  const { tone, weight, next } = here ? walked : plain
  return group(
    [
      ...(ends[index] ? [text(ends[index], { at: [0, -44], tone: 'muted' })] : []),
      ...(here
        ? [
            path('M-42 -26H42V26H-42Z', {
              fill: 'var(--fig-accent)',
              stroke: 'none',
              opacity: 0.22,
            }),
          ]
        : []),
      path('M-42 -26H42V26H-42Z', { tone, strokeWidth: weight }),
      text(name, { at: [0, 0], attrs: { 'font-size': 24 } }),
      guide([18, -26], { to: [18, 26], opacity: 0.65 }),
      guide([-18, -26], { to: [-18, 26], opacity: 0.65 }),
      ...link(index === nodes.length - 1, next),
      group(link(index === 0, 'muted'), { transform: 'rotate(180)' }),
    ],
    { transform: `translate(${offset(index)} 0)` },
  )
}

export const list: Image = {
  label:
    'A circular doubly linked list. Head A points to B, B to tail C, and C back to A. In reverse, C points to B, B to A, and A back to C.',
  seconds: 6,
  marks: (progress) => {
    // The walk follows `next` from the head round the list and back to it. A dot carries it
    // from each node to the one after.
    const { index: current, part } = step(progress, nodes.length)
    const leaving = phase(part, [0.5, 0.96])
    const [x, y] = along(route(current === nodes.length - 1), leaving)
    return [
      group(
        [
          ...nodes.map((name, index) => node(name, { index, here: index === current })),
          ...(leaving > 0 && leaving < 1
            ? [point([x + offset(current), y], { radius: 6, tone: 'accent' })]
            : []),
        ],
        { 'font-size': 19 },
      ),
    ]
  },
}
