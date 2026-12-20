import { path, point, text, turn } from '@understudy-build/figure'
import * as space from '@understudy-build/figure/space'

import { direct, flow, stations } from './flow'

const side = 24
const capacity = 8
const depth = 46
const wall = 58
const top = capacity * side
const camera = space.camera({
  origin: [49, 305],
  azimuth: -turn / 4 - 0.32,
  elevation: 0.4,
})
const at = camera.project
const upright = { x: turn / 4 }
const accent = 'var(--queued)'
const shippedColor = 'var(--delivered)'
/** The classes that set both colors, for whatever element holds the drawing. */
export const palette =
  '[--delivered:#12775f] [--queued:var(--accent)] dark:[--delivered:#75d8b8] dark:[--queued:#b19bff]'
const each = (count: number) => Array.from({ length: count }, (_, i) => i)

const cube = space.box([side, side, side])
const numbers = each(100).map((i) =>
  text(String(i).padStart(2, '0'), {
    at: [0, 0],
    attrs: { 'font-size': 12, 'letter-spacing': 0 },
  }),
)

function layout(compact: boolean) {
  const stage = compact ? 96 : 144
  const thick = compact ? 34 : 27
  const end = stage * stations.length
  const rail: space.Part[] = [
    ...stations.map((_, i) => ({
      solid: space.place(space.box([stage - 5, depth, thick]), {
        at: [(i + 0.5) * stage, 0, -thick],
      }),
      attrs: { 'stroke-opacity': 0.74 },
    })),
    space.surface(
      stations.flatMap((name, i) => [
        path(
          each(Math.floor(stage / 10) - 1)
            .map((j) => `M${stage * i + (j + 1) * 10} 0v${j % 4 === 0 ? 6 : 3}`)
            .join(''),
          { strokeWidth: 0.8 },
        ),
        text(name, {
          at: [(i + 0.5) * stage, thick / 2 + 3],
          attrs: { 'font-size': compact ? 19 : 16, 'font-weight': 600 },
        }),
      ]),
      { at: [0, -depth / 2, 0], rotate: upright },
    ),
    space.surface(
      stations.map((_, i) =>
        path(`M${i * stage + 18} 0h${stage - 36}m-9 -6l9 6l-9 6`, { tone: 'muted' }),
      ),
    ),
  ]

  const scale = each(5).map((i) => i * 2)
  const ruler: space.Part[] = [
    {
      wires: scale.map((value) => [
        [0, wall, value * side],
        [end, wall, value * side],
      ]),
      tone: 'muted',
      weight: 0.8,
      attrs: { opacity: 0.32 },
    },
    {
      wires: [
        [
          [end, wall, 0],
          [end, wall, top],
        ],
        ...scale.map((value): space.Point3[] => [
          [end, wall, value * side],
          [end + 5, wall, value * side],
        ]),
      ],
      tone: 'muted',
    },
  ]
  const labels = scale.map((value) => {
    const [x, y] = at([end, wall, value * side])
    return text(String(value), {
      at: [x + 12, y],
      tone: 'muted',
      attrs: { 'text-anchor': 'start', 'font-size': compact ? 19 : 14 },
    })
  })

  return function delivery(time: number) {
    const { blocks, queues, arrived, shipped } = flow(time)
    const changes: space.Part[] = []
    for (const { step, height, id, waiting, shipped } of blocks) {
      const x = (step * stage) / 2
      const z = height * side
      const color = shipped ? shippedColor : waiting ? accent : 'var(--fig-ink)'
      const scale = Math.min(1, x / side, (end - x) / side)
      if (scale < 0.01) continue
      changes.push({
        solid: space.place(cube, { at: [x, 0, z], scale }),
        fill: 'currentColor',
        attrs: { color, 'fill-opacity': waiting || shipped ? 0.3 : 0.1 },
      })
      if (!compact && scale > 0.7)
        changes.push(
          space.surface([numbers[id % 100]], {
            at: [x, -(side * scale) / 2, z + (side * scale) / 2],
            rotate: upright,
            attrs: { color, opacity: (scale - 0.7) / 0.3 },
          }),
        )
    }

    const line: space.Point3[] = [[0, wall, 0]]
    const notes = []
    queues.forEach((count, i) => {
      if (!count) return
      const center = (i + 0.5) * stage
      const level = count * side
      const left = center - stage * 0.32
      const right = center + stage * 0.32
      line.push(
        [left, wall, 0],
        [left, wall, level],
        [right, wall, level],
        [right, wall, 0],
      )
      changes.push({
        wires: [
          [
            [right, wall, 0],
            [right, wall, level],
            [right, side, level],
            [right, side, 0],
            [right, wall, 0],
          ],
        ],
        dashed: true,
        weight: 1.4,
        attrs: { color: accent },
      })
      const [x, y] = at([center, wall, level])
      const labelY = at([center, wall, top])[1] - 18
      notes.push(
        point([x, y], { radius: 3.5, fill: accent, stroke: 'none' }),
        path(`M${x} ${y}V${labelY + 16}`, { stroke: accent, strokeWidth: 1 }),
        text(`${count} waiting`, {
          at: [x, labelY],
          fill: accent,
          attrs: { 'font-size': compact ? 16 : 15, 'font-weight': 600 },
        }),
      )
    })
    line.push([end, wall, 0])
    const clear = time >= direct
    if (clear) {
      const [x, y] = at([end / 2, wall, side * 5])
      notes.push(
        text('No bottleneck', {
          at: [x, y],
          fill: shippedColor,
          attrs: { 'font-size': compact ? 22 : 17, 'font-weight': 600 },
        }),
      )
    }
    const { mark } = space.view(camera, [
      ...ruler,
      ...rail,
      ...changes,
      { wires: [line], weight: 1.7, attrs: { color: clear ? shippedColor : accent } },
    ])
    const waiting = queues.reduce((a, b) => a + b, 0)
    const backlog = queues
      .flatMap((count, i) => (count ? [`${count} waiting at ${stations[i]}`] : []))
      .join(', ')
    return { marks: [mark, ...labels, ...notes], arrived, shipped, waiting, backlog }
  }
}
export const wide = layout(false)
export const narrow = layout(true)
