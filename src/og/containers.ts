import { arrow, group, guide, path, text, type Mark } from '@understudy-build/figure'
import type { Image } from './image'
import { mix, swing } from './pass'

// The blocks of the post's stack and queue figures. The one `peek` returns is filled.
function block(value: number, [width, height]: [number, number], first: boolean): Mark {
  const tone = first ? 'accent' : 'muted'
  return group(
    [
      path(`M0 0l16 -10h${width}l-16 10Z`, {
        tone,
        fill: 'var(--panel-2)',
        strokeWidth: 1.3,
      }),
      path(`M${width} 0l16 -10v${height}l-16 10Z`, {
        tone,
        fill: first ? 'var(--fig-accent)' : 'var(--panel-2)',
        strokeWidth: 1.3,
      }),
      path(`M0 0h${width}v${height}h${-width}Z`, {
        tone,
        fill: first ? 'var(--fig-accent)' : 'var(--fig-paper)',
        strokeWidth: 1.3,
      }),
      text(String(value), {
        at: [width / 2, height / 2],
        fill: first ? 'var(--accent-ink)' : 'var(--fig-ink)',
        attrs: { 'font-size': 18 },
      }),
    ],
    { transform: `translate(${-width / 2} ${-height / 2})` },
  )
}
const at = (mark: Mark, [x, y]: [number, number], opacity = 1) =>
  group([mark], { transform: `translate(${x} ${y})`, opacity })
const note = { 'font-size': 17 }

const slab: [number, number] = [126, 27]
const rise = 36
const pile = [1, 2, 3, 4]
const top = -(pile.length - 1) * rise

export const stack: Image = {
  label:
    'A stack of four blocks between two guides. A fifth is pushed onto the top, and pop takes the top block, 4, back off.',
  seconds: 5,
  marks: (progress) => {
    // 5 drops onto the pile and becomes the top. Pop lifts it back off.
    const pushed = swing(progress, [0.12, 0.34, 0.6, 0.82])
    const landed = pushed === 1
    const level = top - rise * swing(progress, [0.26, 0.34, 0.6, 0.68])
    // The arrow makes way for the block it sends.
    const offer = Math.max(0, 1 - pushed / 0.15)
    return [
      ...[-75, 75].map((x) => guide([x, top - 100], { to: [x, 34], dashed: true })),
      ...pile.map((value, i) =>
        at(block(value, slab, i === pile.length - 1 && !landed), [0, -i * rise]),
      ),
      at(
        block(5, slab, landed),
        [0, mix([top - 68, top - rise], pushed)],
        mix([0.5, 1], pushed),
      ),
      ...(offer ? [arrow([8, top - 50], { to: [8, top - 26], opacity: offer })] : []),
      text('push(5)', {
        at: [-84, top - 68],
        attrs: { ...note, 'text-anchor': 'end' },
      }),
      arrow([-150, level], { to: [-82, level], tone: 'accent' }),
      text('Top', {
        at: [-158, level],
        tone: 'accent',
        attrs: { ...note, 'text-anchor': 'end' },
      }),
      arrow([90, level], { to: [134, level] }),
      text(`pop() → ${landed ? 5 : 4}`, {
        at: [142, level],
        attrs: { ...note, 'text-anchor': 'start' },
      }),
      arrow([134, -6], { to: [90, -6], tone: 'muted' }),
      text('Bottom', {
        at: [142, -6],
        tone: 'muted',
        attrs: { ...note, 'text-anchor': 'start' },
      }),
    ]
  },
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
  seconds: 6,
  marks: (progress) => {
    // 1 leaves at the front, the line moves up a place and 5 joins at the back. Then the lane
    // rewinds to where it started.
    const left = swing(progress, [0.1, 0.3, 0.8, 0.95])
    const moved = swing(progress, [0.28, 0.5, 0.8, 0.95])
    const served = moved === 1
    // An arrow makes way for the block it sends.
    const clear = (sent: number) => Math.max(0, 1 - sent / 0.3)
    return [
      ...[-52, 42].map((y) =>
        guide([back - 180, y], { to: [front + 168, y], dashed: true }),
      ),
      ...line.flatMap((value, i) => {
        const first = i === line.length - 1
        return [
          first
            ? at(block(value, cube, true), [front + 80 * left, 0], 1 - left)
            : at(block(value, cube, served && i === line.length - 2), [
                back + (i + moved) * pitch,
                0,
              ]),
          text(`[${i}]`, { at: [back + i * pitch, 66], tone: 'muted' }),
        ]
      }),
      at(
        block(5, cube, false),
        [mix([back - 124, back], moved), 0],
        mix([0.5, 1], moved),
      ),
      ...(clear(moved)
        ? [arrow([back - 74, 0], { to: [back - 44, 0], opacity: clear(moved) })]
        : []),
      text('enqueue(5)', { at: [back - 124, 66], attrs: call }),
      ...(clear(left)
        ? [
            arrow([front + 62, 0], {
              to: [front + 130, 0],
              tone: 'accent',
              opacity: clear(left),
            }),
          ]
        : []),
      text(`dequeue() → ${served ? 2 : 1}`, { at: [front + 98, 66], attrs: call }),
      text('Back', { at: [back, -112], attrs: call }),
      arrow([back, -94], { to: [back, -56] }),
      text('Front', { at: [front, -112], tone: 'accent', attrs: call }),
      arrow([front, -94], { to: [front, -56], tone: 'accent' }),
    ]
  },
}
