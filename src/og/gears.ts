import {
  group,
  path,
  polar,
  text,
  turn,
  type Mark,
  type Point,
} from '@understudy-build/figure'
import type { Image } from './image'
import { head, line, ring } from './shapes'

// A gear train: turn the schema and both sides of the stack turn with it.
const size = 8
interface Gear {
  at: Point
  teeth: number
  /** The angle of one tooth. */
  phase: number
  holes: number
}
const drive: Gear = { at: [0, 0], teeth: 24, phase: 0, holes: 6 }
const reach = (size * (24 + 16)) / 2
// A driven gear meshes when one of its gaps faces a tooth of the drive gear.
const left: Gear = { at: [-reach, 0], teeth: 16, phase: -turn / 32, holes: 4 }
const right: Gear = { at: [reach, 0], teeth: 16, phase: turn / 2 - turn / 32, holes: 4 }

const pitch = ({ teeth }: Gear) => (size * teeth) / 2
function outline(gear: Gear) {
  const step = turn / gear.teeth
  const [root, tip] = [pitch(gear) - 1.25 * size, pitch(gear) + size]
  return (
    line(
      Array.from({ length: gear.teeth }, (_, k) => {
        const angle = gear.phase + k * step
        return [
          polar(gear.at, { radius: root, angle: angle - 0.28 * step }),
          polar(gear.at, { radius: tip, angle: angle - 0.12 * step }),
          polar(gear.at, { radius: tip, angle: angle + 0.12 * step }),
          polar(gear.at, { radius: root, angle: angle + 0.28 * step }),
        ]
      }).flat(),
    ) + 'Z'
  )
}

/** A gear turned by a number of its own teeth. */
function gear(gear: Gear, { tone, by }: { tone: 'accent' | 'ink'; by: number }): Mark {
  const radius = pitch(gear)
  const [x, y] = gear.at
  const holes = Array.from({ length: gear.holes }, (_, i) =>
    ring(
      polar(gear.at, { radius: radius * 0.52, angle: (i * turn) / gear.holes }),
      radius * 0.17,
    ),
  ).join('')
  const marks = [
    path(outline(gear), { tone, fill: 'var(--fig-paper)', strokeWidth: 1.8 }),
    ...(tone === 'accent'
      ? [path(outline(gear), { fill: 'var(--fig-accent)', stroke: 'none', opacity: 0.2 })]
      : []),
    path(ring(gear.at, radius), {
      tone,
      opacity: 0.55,
      attrs: { 'stroke-dasharray': '2 5' },
    }),
    path(ring(gear.at, radius - 2.6 * size) + holes, { tone, opacity: 0.8 }),
    path(ring(gear.at, 13) + `M${x - 4} ${y - 17}h8v6h-8Z`, {
      tone,
      fill: 'var(--fig-paper)',
      strokeWidth: 1.5,
    }),
  ]
  const degrees = (by / gear.teeth) * 360
  return group(marks, { transform: `rotate(${degrees.toFixed(2)} ${x} ${y})` })
}

// The way a gear turns, as an arc over its top. Neighbours turn opposite ways.
function spin(gear: Gear, clockwise: boolean): Mark[] {
  const radius = pitch(gear) + size + 14
  const [from, to] = clockwise ? [-0.34, -0.16] : [-0.16, -0.34]
  const at = (t: number) => polar(gear.at, { radius, angle: t * turn })
  return [
    path(
      `M${at(from).join(' ')}A${radius} ${radius} 0 0 ${clockwise ? 1 : 0} ${at(to).join(' ')}`,
      { strokeWidth: 1.5 },
    ),
    head(at(to + (clockwise ? -0.02 : 0.02)), { to: at(to), tone: 'ink' }),
  ]
}

const names = pitch(drive) + size + 34
const name = { 'font-size': 17 }

export const gears: Image = {
  label:
    'Three meshed gears. The GraphQL schema in the middle drives the server types on one side and the client hooks on the other, so both turn whenever it does.',
  // Meshed teeth pass one for one. The keyways line up again once the schema has made two
  // turns, and the smaller gears three.
  seconds: 16,
  marks: (progress) => [
    path(`M${-reach - 96} 0H${reach + 96}`, {
      tone: 'muted',
      opacity: 0.5,
      attrs: { 'stroke-dasharray': '12 4 2 4' },
    }),
    gear(left, { tone: 'ink', by: -progress * 2 * drive.teeth }),
    gear(right, { tone: 'ink', by: -progress * 2 * drive.teeth }),
    gear(drive, { tone: 'accent', by: progress * 2 * drive.teeth }),
    ...spin(drive, true),
    ...spin(left, false),
    ...spin(right, false),
    text('GraphQL schema', { at: [0, names], tone: 'accent', attrs: name }),
    text('Server types', { at: [-reach - 14, names], attrs: name }),
    text('Client hooks', { at: [reach + 14, names], attrs: name }),
  ],
}
