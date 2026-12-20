import {
  arrow,
  group,
  guide,
  path,
  point,
  text,
  type Mark,
} from '@understudy-build/figure'
import type { Image } from './png'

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

function node(name: string, index: number): Mark {
  const head = index === 0
  const last = index === nodes.length - 1
  return group(
    [
      ...(head || last
        ? [text(head ? 'HEAD' : 'TAIL', { at: [0, -44], tone: 'muted' })]
        : []),
      ...(head
        ? [
            path('M-42 -26H42V26H-42Z', {
              fill: 'var(--fig-accent)',
              stroke: 'none',
              opacity: 0.22,
            }),
          ]
        : []),
      path('M-42 -26H42V26H-42Z', {
        tone: head ? 'accent' : 'ink',
        strokeWidth: head ? 2.5 : 1.5,
      }),
      text(name, { at: [0, 0], attrs: { 'font-size': 24 } }),
      guide([18, -26], { to: [18, 26], opacity: 0.65 }),
      guide([-18, -26], { to: [-18, 26], opacity: 0.65 }),
      ...link(last, head ? 'accent' : 'muted'),
      group(link(head, 'muted'), { transform: 'rotate(180)' }),
    ],
    { transform: `translate(${pitch * index - span / 2} 0)` },
  )
}

export const list: Image = {
  label:
    'A circular doubly linked list. Head A points to B, B to tail C, and C back to A. In reverse, C points to B, B to A, and A back to C.',
  marks: [group(nodes.map(node), { 'font-size': 19 })],
}
