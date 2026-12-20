import { arrow, group, path, point, text, type Mark } from '@understudy-build/figure'
import type { Image } from './image'
import { mix, swing } from './pass'

// The month the post came out, its publication day picked, and the next month
// sliding in under a drag.
const [across, down] = [40, 34]
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const frame =
  'M-10 -84H290q10 0 10 10V162q0 10 -10 10H-10q-10 0 -10 -10V-74q0 -10 10 -10Z'

function month(
  name: string,
  { first, days, picked }: { first: number; days: number; picked?: number },
): Mark[] {
  return [
    path(frame, { strokeWidth: 1.5 }),
    text(name, { at: [8, -56], attrs: { 'font-size': 17, 'text-anchor': 'start' } }),
    path('M246 -61l-5 5l5 5M266 -61l5 5l-5 5', { tone: 'muted', strokeWidth: 1.5 }),
    ...weekdays.map((day, i) =>
      text(day, {
        at: [(i + 0.5) * across, -22],
        tone: 'muted',
        attrs: { 'font-size': 13 },
      }),
    ),
    ...Array.from({ length: days }, (_, i) => {
      const slot = first + i
      const at: [number, number] = [
        ((slot % 7) + 0.5) * across,
        14 + Math.floor(slot / 7) * down,
      ]
      return i + 1 === picked
        ? [
            point(at, { radius: 15, tone: 'accent' }),
            text(String(i + 1), { at, fill: 'var(--accent-ink)' }),
          ]
        : [text(String(i + 1), { at })]
    }).flat(),
  ]
}

const gap = 356
const touch = 206

export const calendar: Image = {
  label:
    'A date picker showing November 2022 with the 20th picked. December slides in beside it as the reader drags across.',
  seconds: 5,
  marks: (progress) => {
    // The drag carries December into November's place, holds, and carries it back.
    const dragged = swing(progress, [0.12, 0.42, 0.6, 0.9])
    const finger = gap + 120 - gap * dragged
    return [
      // Weeks start on Monday. 1 November 2022 was a Tuesday, 1 December a Thursday,
      // 1 January 2023 a Sunday.
      group(month('November 2022', { first: 1, days: 30, picked: 20 }), {
        transform: `translate(${-gap * dragged} 0)`,
        opacity: mix([1, 0.4], dragged),
      }),
      group(month('December 2022', { first: 3, days: 31 }), {
        transform: `translate(${gap - gap * dragged} 0)`,
        opacity: mix([0.4, 1], dragged),
      }),
      // January follows December in, so the picker never shows an empty half.
      ...(dragged
        ? [
            group(month('January 2023', { first: 6, days: 31 }), {
              transform: `translate(${2 * gap - gap * dragged} 0)`,
              opacity: 0.4 * dragged,
            }),
          ]
        : []),
      ...(finger - 12 > 190
        ? [
            arrow([finger - 12, touch], {
              to: [172, touch],
              tone: 'accent',
              strokeWidth: 2,
            }),
          ]
        : []),
      point([finger, touch], { radius: 11, tone: 'accent', open: true, strokeWidth: 2 }),
      point([finger, touch], { radius: 5, tone: 'accent' }),
      text('Drag', {
        at: [finger + 22, touch],
        tone: 'accent',
        attrs: { 'font-size': 17, 'text-anchor': 'start' },
      }),
    ]
  },
  logo: 60,
}
