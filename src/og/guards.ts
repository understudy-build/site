import { path, text } from '@understudy-build/figure'
import type { Image } from './image'
import { phase, step } from './pass'
import { box, bracket } from './shapes'

// A union as a bar of its members, and each type guard as the span it keeps.
// The post's two error types are shortened to fit a cell.
const members = ['ActiveUser', 'DeletedUser', 'BannedUser', 'AuthError', 'ArgsError']
const users = 3
const [width, height] = [116, 54]
const call = { 'font-size': 17 }
// Each guard, the cells it speaks about, and where its bracket hangs.
const calls = [
  { name: 'isType', cells: [0, 1], drop: 14, tone: 'ink' },
  { name: 'isEither', cells: [0, users], drop: 58, tone: 'ink' },
  { name: 'isNot', cells: [users, members.length], drop: -14, tone: 'muted' },
] as const

export const guards: Image = {
  label:
    'A union of three user types and two error types, drawn as a bar of five cells. isType keeps one cell, isEither keeps the three users, and isNot rules the two errors out.',
  seconds: 6,
  marks: (progress) => {
    // The accent moves from guard to guard. Its plate fades from the cells of one to the
    // cells of the next.
    const { index: active, part } = step(progress, calls.length)
    const handed = phase(part, [0.76, 0.98])
    const plates = [active, (active + 1) % calls.length].map((call, i) => {
      const [first, last] = calls[call].cells
      return {
        d: box([first * width, 0], [(last - first) * width, height]),
        opacity: i ? handed : 1 - handed,
      }
    })
    return [
      ...plates.map(({ d, opacity }) =>
        path(d, { fill: 'var(--fig-accent)', stroke: 'none', opacity: 0.24 * opacity }),
      ),
      path(
        members
          .slice(users)
          .map((_, i) => box([(users + i) * width, 0], [width, height]))
          .join(''),
        { tone: 'muted', attrs: { 'stroke-dasharray': '5 4' } },
      ),
      path(
        members
          .slice(0, users)
          .map((_, i) => box([i * width, 0], [width, height]))
          .join(''),
        { strokeWidth: 1.5 },
      ),
      ...plates.map(({ d, opacity }) =>
        path(d, { tone: 'accent', strokeWidth: 2.5, opacity }),
      ),
      ...members.map((member, i) =>
        text(member, {
          at: [(i + 0.5) * width, height / 2],
          tone: i < users ? 'ink' : 'muted',
        }),
      ),
      ...calls.flatMap(({ name, cells: [first, last], drop, tone }, i) =>
        bracket([first * width, drop > 0 ? height : 0], {
          to: last * width,
          label: name,
          drop,
          tone: i === active ? 'accent' : tone,
          attrs: call,
        }),
      ),
    ]
  },
}
