import { arrow, group, guide, path, text, type Mark } from '@understudy-build/figure'
import type { Image } from './png'

// The blocks of the post's stack and queue figures. The one `peek` returns is filled.
function block(value: number, [width, height]: [number, number], first: boolean): Mark {
  const tone = first ? 'accent' : 'muted'
  return group(
    [
      path(`M0 0l16 -10h${width}l-16 10Z`, { tone, fill: '#1b1b1b', strokeWidth: 1.3 }),
      path(`M${width} 0l16 -10v${height}l-16 10Z`, {
        tone,
        fill: first ? 'var(--fig-accent)' : '#2a2a2a',
        strokeWidth: 1.3,
      }),
      path(`M0 0h${width}v${height}h${-width}Z`, {
        tone,
        fill: first ? 'var(--fig-accent)' : 'var(--fig-paper)',
        strokeWidth: 1.3,
      }),
      text(String(value), {
        at: [width / 2, height / 2],
        fill: first ? '#120a33' : 'var(--fig-ink)',
        attrs: { 'font-size': 18 },
      }),
    ],
    { transform: `translate(${-width / 2} ${-height / 2})` },
  )
}
const at = (mark: Mark, x: number, y: number, opacity = 1) =>
  group([mark], { transform: `translate(${x} ${y})`, opacity })
const note = { 'font-size': 17 }

const slab: [number, number] = [126, 27]
const rise = 36
const pile = [1, 2, 3, 4]
const top = -(pile.length - 1) * rise

export const stack: Image = {
  label:
    'A stack of four blocks between two guides. A fifth is pushed onto the top, and pop takes the top block, 4, back off.',
  marks: [
    ...[-75, 75].map((x) => guide([x, top - 100], { to: [x, 34], dashed: true })),
    ...pile.map((value, i) =>
      at(block(value, slab, i === pile.length - 1), 0, -i * rise),
    ),
    at(block(5, slab, false), 0, top - 68, 0.5),
    arrow([8, top - 50], { to: [8, top - 26] }),
    text('push(5)', {
      at: [-84, top - 68],
      attrs: { ...note, 'text-anchor': 'end' },
    }),
    arrow([-150, top], { to: [-82, top], tone: 'accent' }),
    text('Top', {
      at: [-158, top],
      tone: 'accent',
      attrs: { ...note, 'text-anchor': 'end' },
    }),
    arrow([90, top], { to: [134, top] }),
    text('pop() → 4', { at: [142, top], attrs: { ...note, 'text-anchor': 'start' } }),
    arrow([134, -6], { to: [90, -6], tone: 'muted' }),
    text('Bottom', {
      at: [142, -6],
      tone: 'muted',
      attrs: { ...note, 'text-anchor': 'start' },
    }),
  ],
}

const cube: [number, number] = [64, 64]
const pitch = 92
const line = [4, 3, 2, 1]
const back = -((line.length - 1) / 2) * pitch
const front = -back
const call = { 'font-size': 18 }

export const queue: Image = {
  label:
    'A queue of four blocks in a lane. A fifth joins at the back, and dequeue takes the block at the front, 1, the first one that was added.',
  marks: [
    ...[-52, 42].map((y) =>
      guide([back - 180, y], { to: [front + 168, y], dashed: true }),
    ),
    ...line.flatMap((value, i) => [
      at(block(value, cube, i === line.length - 1), back + i * pitch, 0),
      text(`[${i}]`, { at: [back + i * pitch, 66], tone: 'muted' }),
    ]),
    at(block(5, cube, false), back - 124, 0, 0.5),
    arrow([back - 74, 0], { to: [back - 44, 0] }),
    text('enqueue(5)', { at: [back - 124, 66], attrs: call }),
    arrow([front + 62, 0], { to: [front + 130, 0], tone: 'accent' }),
    text('dequeue() → 1', { at: [front + 98, 66], attrs: call }),
    text('Back', { at: [back, -112], attrs: call }),
    arrow([back, -94], { to: [back, -56] }),
    text('Front', { at: [front, -112], tone: 'accent', attrs: call }),
    arrow([front, -94], { to: [front, -56], tone: 'accent' }),
  ],
}
