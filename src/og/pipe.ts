import {
  arrow,
  path,
  point,
  polar,
  text,
  turn,
  type Point,
} from '@understudy-build/figure'
import type { Image } from './image'
import { mix, swing } from './pass'
import { box, ring } from './shapes'

// A pipe run to the resolver with two fittings on it. A plugin is a fitting:
// it sits on the line before the resolver and the resolver never changes.
const bore = 12
const inlet = -290
const tank = { left: 190, width: 118, height: 124 }
const valve = { x: -120, wheel: -82 }
const gauge = { at: [44, -96] as Point, radius: 46 }

const body =
  `M${valve.x - 38} -22L${valve.x} 0L${valve.x - 38} 22Z` +
  `M${valve.x + 38} -22L${valve.x} 0L${valve.x + 38} 22Z`
const flanges = [-44, 38].map((x) => box([valve.x + x, -24], [6, 48])).join('')
const stem =
  `M${valve.x} 0V${valve.wheel}` +
  box([valve.x - 11, -46], [22, 14]) +
  ring([valve.x, 0], 5)

// The dial reads from lower left, round the top, to lower right.
const sweep = (t: number) => (0.375 + 0.75 * t) * turn
const ticks = Array.from({ length: 13 }, (_, i) => {
  const angle = sweep(i / 12)
  const from = polar(gauge.at, { radius: gauge.radius - (i % 3 ? 7 : 12), angle })
  return `M${from.join(' ')}L${polar(gauge.at, { radius: gauge.radius - 3, angle }).join(' ')}`
}).join('')
const reading = 0.68
// A query takes this share of the pass to run the pipe, at a steady rate.
const run = [0.08, 0.8] as const
const name = { 'font-size': 17 }

export const pipe: Image = {
  label:
    'A pipe carries a query to its resolver. Two fittings sit on the pipe before it: a valve for the authorize plugin and a gauge for the logger plugin.',
  seconds: 5,
  marks: (progress) => {
    // A query runs the pipe behind the fittings. The valve lights as it checks the query, and
    // the gauge's needle kicks as the query passes under it.
    const sent = (progress - run[0]) / (run[1] - run[0])
    const passing = (x: number, reach: number) => {
      const at = mix(run, (x - inlet) / (tank.left - inlet))
      return swing(progress, [at - reach, at, at + 0.03, at + 2 * reach])
    }
    const needle = polar(gauge.at, {
      radius: gauge.radius - 16,
      angle: sweep(reading + 0.24 * passing(gauge.at[0], 0.09)),
    })
    return [
      path(`M${inlet} ${-bore}H${tank.left}M${inlet} ${bore}H${tank.left}`, {
        strokeWidth: 1.6,
      }),
      path(box([inlet - 6, -22], [6, 44]), { strokeWidth: 1.6 }),
      ...[-262, -50, 112].map((x) => arrow([x, 0], { to: [x + 46, 0], tone: 'muted' })),
      ...(sent > 0 && sent < 1
        ? [
            point([mix([inlet + 8, tank.left - 8], sent), 0], {
              radius: 6,
              opacity: Math.min(1, sent * 14, (1 - sent) * 14),
            }),
          ]
        : []),
      text('Query', { at: [inlet + 44, -34], attrs: name }),

      path(box([tank.left, -tank.height / 2], [tank.width, tank.height]), {
        fill: 'var(--fig-paper)',
        strokeWidth: 1.8,
      }),
      text('Resolver', { at: [tank.left + tank.width / 2, 0], attrs: name }),

      path(box([valve.x - 44, -bore - 1], [88, 2 * bore + 2]), {
        fill: 'var(--fig-paper)',
        stroke: 'none',
      }),
      path(flanges + body, { tone: 'accent', fill: 'var(--fig-paper)', strokeWidth: 2 }),
      path(body, {
        fill: 'var(--fig-accent)',
        stroke: 'none',
        opacity: 0.24 + 0.5 * passing(valve.x, 0.06),
      }),
      path(stem, { tone: 'accent', fill: 'var(--fig-paper)', strokeWidth: 2 }),
      path(`M${valve.x - 34} ${valve.wheel}H${valve.x + 34}`, {
        tone: 'accent',
        strokeWidth: 5,
      }),
      text('Authorize plugin', {
        at: [valve.x, valve.wheel - 28],
        tone: 'accent',
        attrs: name,
      }),

      path(
        box(
          [gauge.at[0] - 7, gauge.at[1] + gauge.radius],
          [14, -gauge.at[1] - gauge.radius - bore],
        ),
        {
          tone: 'accent',
          fill: 'var(--fig-paper)',
          strokeWidth: 2,
        },
      ),
      path(ring(gauge.at, gauge.radius), {
        tone: 'accent',
        fill: 'var(--fig-paper)',
        strokeWidth: 2,
      }),
      path(ring(gauge.at, gauge.radius), {
        fill: 'var(--fig-accent)',
        stroke: 'none',
        opacity: 0.14,
      }),
      path(ticks, { tone: 'accent', strokeWidth: 1.4 }),
      path(`M${gauge.at.join(' ')}L${needle.join(' ')}`, { strokeWidth: 2.2 }),
      point(gauge.at, { radius: 4 }),
      text('Logger plugin', {
        at: [gauge.at[0], gauge.at[1] - gauge.radius - 22],
        tone: 'accent',
        attrs: name,
      }),
    ]
  },
}
