import { path, point, text, type Mark, type Point } from '@understudy-build/figure'
import type { Image } from './image'
import { phase } from './pass'

// The post's seven milestones. The first three are open to this user.
const milestones = ['MS1', 'MS1.5', 'MS2', 'MS3', 'MS4', 'MS4.5', 'Nav']
const open = 3

const row = 38
const rows = milestones.map((_, i) => i * row)
const middle = rows[open]
const bus = 170
const gap = 46
const baseline = 44
const flag = 232
const lamp = 380
const bulb = 12

// A switch is two contacts and a blade that drops onto the second one.
function contact(at: Point, live: boolean) {
  return point(at, { radius: 3.5, tone: live ? 'accent' : 'ink', open: true })
}
/** A blade, from lifted off its second contact at 0 to closed on it at 1. */
function blade([x, y]: Point, closed: number) {
  const lift = -0.5 * (1 - closed)
  return `M${x} ${y}L${x + gap * Math.cos(lift)} ${y + gap * Math.sin(lift)}`
}

function branch(name: string, { i, closed }: { i: number; closed: number }): Mark[] {
  const y = rows[i]
  const on = closed === 1
  const tone = on ? 'accent' : 'muted'
  const cross = bulb * Math.SQRT1_2
  return [
    path(`M${bus} ${y}H${flag}`, { tone: 'accent', strokeWidth: 2 }),
    path(blade([flag, y], closed), { tone: on ? 'accent' : 'ink', strokeWidth: 2 }),
    path(`M${flag + gap} ${y}H${lamp - bulb}`, { tone, strokeWidth: on ? 2 : 1 }),
    contact([flag, y], true),
    contact([flag + gap, y], on),
    point([lamp, y], { radius: bulb, tone, open: !on }),
    path(
      `M${lamp - cross} ${y - cross}L${lamp + cross} ${y + cross}M${lamp - cross} ${y + cross}L${lamp + cross} ${y - cross}`,
      { stroke: on ? 'var(--accent-ink)' : undefined, tone, strokeWidth: on ? 1.6 : 1 },
    ),
    text(name, {
      at: [lamp + bulb + 12, y],
      tone: on ? 'accent' : 'muted',
      attrs: { 'text-anchor': 'start' },
    }),
  ]
}

const bracket = 474

// Which product the lamps of a span of rows show.
function version(label: string, [from, to]: Point, tone: 'accent' | 'muted') {
  return [
    path(`M${bracket - 8} ${from - bulb}h8V${to + bulb}h-8`, { tone }),
    text(label, {
      at: [bracket + 14, (from + to) / 2],
      tone,
      attrs: { 'text-anchor': 'start', 'font-size': 19 },
    }),
  ]
}

export const flags: Image = {
  label: `A circuit: one baseline switch feeds ${milestones.length} milestone switches, each with its own lamp. The baseline and the first ${open} milestone switches are closed, so those lamps show 2.0 while the other ${milestones.length - open} stay on 1.0.`,
  seconds: 7,
  marks: (progress) => {
    // The remaining milestones ship one after another until every lamp shows 2.0. Then their
    // switches open again together.
    const closed = milestones.map((_, i) =>
      i < open
        ? 1
        : phase(progress, [0.1 + (i - open) * 0.17, 0.17 + (i - open) * 0.17]) -
          phase(progress, [0.86, 0.94]),
    )
    const live = closed.filter((each) => each === 1).length
    return [
      path(`M0 ${middle}H${baseline}M${baseline + gap} ${middle}H${bus}`, {
        tone: 'accent',
        strokeWidth: 2,
      }),
      path(blade([baseline, middle], 1), { tone: 'accent', strokeWidth: 2 }),
      path(`M${bus} ${rows[0]}V${rows.at(-1)}`, { tone: 'accent', strokeWidth: 2 }),
      point([0, middle], { radius: 5, tone: 'accent' }),
      contact([baseline, middle], true),
      contact([baseline + gap, middle], true),
      ...rows.map((y) => point([bus, y], { radius: 3, tone: 'accent' })),
      text('Baseline', { at: [baseline + gap / 2, middle - 24], tone: 'accent' }),
      text('Milestones', { at: [flag + gap / 2, rows[0] - 30] }),
      ...milestones.flatMap((name, i) => branch(name, { i, closed: closed[i] })),
      ...version('2.0', [rows[0], rows[live - 1]], 'accent'),
      ...(live < rows.length
        ? version('1.0', [rows[live], rows[rows.length - 1]], 'muted')
        : []),
    ]
  },
}
