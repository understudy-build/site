import {
  group,
  guide,
  hatch,
  leader,
  path,
  point,
  polar,
  text,
  turn,
  type Point,
} from '@understudy-build/figure'
import type { Image } from './image'

const center: Point = [0, 0]
const teeth = 16
const pitch = turn / teeth
const tip = 120
const root = 103

const at = (radius: number, angle: number) => polar(center, { radius, angle })
const ring = (radius: number, [x, y]: Point = center) =>
  `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`
const arc = (radius: number, from: number, to: number) =>
  `M${at(radius, from).join(' ')}A${radius} ${radius} 0 0 ${to > from ? 1 : 0} ${at(radius, to).join(' ')}`

// Each tooth rises straight up its face, then slopes back down to the next root.
const wheel =
  'M' +
  Array.from({ length: teeth }, (_, i) => [at(root, i * pitch), at(tip, i * pitch)])
    .flat()
    .map((p) => p.map((n) => n.toFixed(2)).join(' '))
    .join('L') +
  'Z'

// The pawl seats in the notch at the upper right and hangs from a pin above it.
const notch = -turn / 8
const seat = at(root, notch)
const heel = at(root + 9, notch)
const pin: Point = [seat[0] - 26, seat[1] - 86]
const length = Math.hypot(pin[0] - seat[0], pin[1] - seat[1])
const along: Point = [(pin[0] - seat[0]) / length, (pin[1] - seat[1]) / length]
const eye = 11
const left: Point = [pin[0] + along[1] * eye, pin[1] - along[0] * eye]
const right: Point = [pin[0] - along[1] * eye, pin[1] + along[0] * eye]
const pawl = `M${right.join(' ')}L${heel.join(' ')}L${seat.join(' ')}L${left.join(' ')}A${eye} ${eye} 0 0 1 ${right.join(' ')}Z`

// A turn clockwise slides the pawl up a slope. A turn back jams a face against it.
const free = { radius: 142, from: 0.62, to: 1.5 }
const jam = { radius: 142, from: 0.34, to: -0.18 }
const head = (radius: number, to: number) => {
  const back = to - 0.11
  return path(
    `M${at(radius, to).join(' ')}L${at(radius + 7, back).join(' ')}L${at(radius - 7, back).join(' ')}Z`,
    { fill: 'var(--fig-ink)', strokeWidth: 1 },
  )
}
const stop = at(jam.radius, jam.to)

// The pawl swings on its pin. This turn of it lifts its tip from a root to a tip of the wheel.
const arm: Point = [seat[0] - pin[0], seat[1] - pin[1]]
const outward = (-arm[1] * seat[0] + arm[0] * seat[1]) / root
const lift = (((tip - root) / outward) * 360) / turn
// How far through a tooth the pawl drops back into the next notch.
const drop = 0.86
// The wheel's holes repeat every sixth of a turn and its teeth every sixteenth, so the wheel
// looks the same again after half a turn.
const clicks = teeth / 2

export const ratchet: Image = {
  label:
    'A ratchet wheel held by a pawl. It turns freely one way, toward fewer imports of deprecated code, and the pawl blocks it from turning back toward more.',
  seconds: 4.8,
  marks: (progress) => {
    // The wheel turns the free way at a steady rate. Each tooth lifts the pawl, which drops
    // into the notch behind it.
    const tooth = (progress * clicks) % 1
    const raised = tooth < drop ? tooth / drop : (1 - tooth) / (1 - drop)
    return [
      guide([-150, 0], { to: [150, 0], dashed: true }),
      guide([0, -150], { to: [0, 150], dashed: true }),
      group(
        [
          path(wheel, { fill: 'var(--fig-paper)', strokeWidth: 1.6 }),
          path(ring(84), { opacity: 0.5 }),
          ...Array.from({ length: 6 }, (_, i) => path(ring(17, at(55, (i * turn) / 6)))),
        ],
        { transform: `rotate(${(progress * 180).toFixed(2)})` },
      ),
      hatch(ring(26) + ring(10), { pitch: 5, opacity: 0.6 }),
      path(ring(26)),
      path(ring(10)),

      group(
        [
          path(pawl, { tone: 'accent', fill: 'var(--fig-paper)', strokeWidth: 2 }),
          path(pawl, { fill: 'var(--fig-accent)', stroke: 'none', opacity: 0.22 }),
        ],
        { transform: `rotate(${(raised * lift).toFixed(2)} ${pin.join(' ')})` },
      ),
      point(pin, { radius: 3.5, tone: 'accent' }),
      leader([pin[0] + 8, pin[1] + 22], {
        to: [150, -152],
        label: 'CI check',
        tone: 'accent',
      }),

      path(arc(jam.radius, jam.from, jam.to), { tone: 'muted', strokeWidth: 1.6 }),
      path(
        `M${at(jam.radius - 9, jam.to).join(' ')}L${at(jam.radius + 9, jam.to).join(' ')}`,
        { tone: 'muted', strokeWidth: 2.4 },
      ),
      text('more imports', {
        at: [stop[0] + 22, at(jam.radius, 0.08)[1]],
        tone: 'muted',
        attrs: { 'text-anchor': 'start' },
      }),

      path(arc(free.radius, free.from, free.to), { strokeWidth: 1.6 }),
      head(free.radius, free.to),
      text('fewer imports', {
        at: [at(free.radius, free.from)[0] + 22, at(free.radius, free.from)[1] + 10],
        attrs: { 'text-anchor': 'start' },
      }),
    ]
  },
}
