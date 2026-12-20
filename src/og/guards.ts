import { path, text } from '@understudy-build/figure'
import type { Image } from './png'
import { box, bracket } from './shapes'

// A union as a bar of its members, and each type guard as the span it keeps.
// The post's two error types are shortened to fit a cell.
const members = ['ActiveUser', 'DeletedUser', 'BannedUser', 'AuthError', 'ArgsError']
const users = 3
const [width, height] = [116, 54]
const call = { 'font-size': 17 }

export const guards: Image = {
  label:
    'A union of three user types and two error types, drawn as a bar of five cells. isType keeps one cell, isEither keeps the three users, and isNot rules the two errors out.',
  marks: [
    path(box([0, 0], [width, height]), {
      fill: 'var(--fig-accent)',
      stroke: 'none',
      opacity: 0.24,
    }),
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
    path(box([0, 0], [width, height]), { tone: 'accent', strokeWidth: 2.5 }),
    ...members.map((member, i) =>
      text(member, {
        at: [(i + 0.5) * width, height / 2],
        tone: i < users ? 'ink' : 'muted',
      }),
    ),
    ...bracket([0, height], { to: width, label: 'isType', tone: 'accent', attrs: call }),
    ...bracket([0, height], {
      to: users * width,
      label: 'isEither',
      drop: 58,
      attrs: call,
    }),
    ...bracket([users * width, 0], {
      to: members.length * width,
      label: 'isNot',
      drop: -14,
      tone: 'muted',
      attrs: call,
    }),
  ],
}
