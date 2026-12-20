import {
  element,
  group,
  guide,
  path,
  point,
  projection,
  scale,
  text,
  type Mark,
  type Point,
} from '@understudy-build/figure'
import { gaussianSmoothing, getCropLeft } from '~/components/demos/RunwayCamera/camera'
import { dark, frame as still, gold, ivory } from '~/components/demos/RunwayCamera/plates'
import { WALK_DEMO_META, WALK_FRAMES } from '~/components/demos/RunwayCamera/runwayData'
import { walkCenters } from '~/components/demos/RunwayCamera/walk'
import type { Image } from './image'

// The post's pipeline figure, pared down: one look as film, the detection
// boxes, the gate that crops along the smoothed pan, and the portrait it gives.
const { width, height, targetWidth, cols, rows, fps, spriteUrl } = WALK_DEMO_META
const centers = gaussianSmoothing(walkCenters(() => true))
const accent = 'var(--fig-accent)'
const ink = 'var(--fig-ink)'
// The film and the detection plate are dark in both themes. What sits on the page around them
// takes these colors, light then dark: the gate's lines, the review label, the gate's two slabs.
const palette =
  '[--gate:var(--accent)] [--review:#8a5a00] [--slab:#e3ddf5] [--slab-back:#c9bfee] dark:[--gate:#ac98ff] dark:[--review:#f6d195] dark:[--slab:#292537] dark:[--slab-back:#0c0b11]'
const purple = 'var(--gate)'
const review = 'var(--review)'

const [dx, dy, sy] = [0.36, -0.16, 0.49]
const project = projection({ origin: [64, 154], x: [dx, dy], y: [0, sy], z: [191, 43] })
// Lay a frame's own pixel coordinates on the plate at this depth.
const plate = (depth: number) => ({
  transform: `matrix(${dx} ${dy} 0 ${sy} ${project([0, 0, depth]).join(' ')})`,
})

/** The id of the look's contact sheet, which lays its frames out in a grid. */
export const film = 'runway-film'
/** Where a frame sits on the contact sheet. */
export function cell(index: number): Point {
  const frame = (index + WALK_FRAMES.length) % WALK_FRAMES.length
  return [(frame % cols) * width, Math.floor(frame / cols) * height]
}
/** A frame of the look, or the `crop` of it that starts this far across. */
function photo(index: number, crop?: number) {
  const [x, y] = cell(index)
  const across = crop === undefined ? width : targetWidth
  return element('svg', {
    attrs: {
      x: crop ?? 0,
      width: across,
      height,
      viewBox: `${x + (crop ?? 0)} ${y} ${across} ${height}`,
      overflow: 'hidden',
    },
    children: [element('use', { attrs: { href: `#${film}` } })],
  })
}
const rect = (attrs: Record<string, string | number>) =>
  element('rect', { attrs: { width, height, ...attrs } })

const perforations = Array.from(
  { length: width / 20 },
  (_, i) => `M${4 + i * 20} -15h12v9h-12ZM${4 + i * 20} 366h12v9h-12Z`,
).join('')

const strip = (index: number) =>
  [-2, -1, 0].map((n) =>
    group(
      [
        rect({
          y: -21,
          height: height + 42,
          fill: '#101012',
          stroke: '#bab7b0',
          'stroke-width': 2,
        }),
        path(perforations, { fill: '#bcb8af', stroke: 'none' }),
        photo(index + n),
        rect({ stroke: ivory, 'stroke-opacity': 0.6, 'stroke-width': 1.6 }),
      ],
      { ...plate(n * 0.085), opacity: 1 + n * 0.26 },
    ),
  )

function detection(frame: (typeof WALK_FRAMES)[number]) {
  const chosen = frame.boxes[frame.correctedBoxIndex]
  const middle = (chosen.xMin + chosen.xMax) / 2
  return group(
    [
      rect({
        fill: '#1e1e1f',
        'fill-opacity': 0.92,
        stroke: '#b3afa7',
        'stroke-width': 2,
      }),
      group([photo(frame.index)], { opacity: 0.36 }),
      ...frame.boxes
        .filter((box) => box !== chosen)
        .map((box) =>
          rect({
            x: box.xMin,
            y: box.yMin,
            width: box.xMax - box.xMin,
            height: box.yMax - box.yMin,
            stroke: ivory,
            'stroke-width': 2,
            'stroke-dasharray': '9 6',
            opacity: 0.75,
          }),
        ),
      rect({
        x: chosen.xMin,
        y: chosen.yMin,
        width: chosen.xMax - chosen.xMin,
        height: chosen.yMax - chosen.yMin,
        fill: gold,
        'fill-opacity': 0.14,
        stroke: gold,
        'stroke-width': 4,
      }),
      path(`M${middle} -24V384M${middle - 38} 180h76`, {
        stroke: gold,
        strokeWidth: 2,
        attrs: { 'stroke-dasharray': '7 6' },
      }),
      point([middle, 180], { radius: 8, fill: gold, stroke: dark }),
    ],
    plate(1),
  )
}

// The gate with its opening `left` across the frame, the rays that carry the opening to the
// portrait, and the portrait itself.
function crop(index: number, left: number) {
  const right = left + targetWidth
  const mount = `M${left - 78} -39h${targetWidth + 156}v438h-${targetWidth + 156}ZM${left} 0v360h${targetWidth}V0Z`
  const rule = (transform: string) =>
    group(
      [
        scale({
          kind: 'linear',
          from: [0, 0],
          length: height,
          steps: 40,
          major: 5,
          majorLength: 22,
          minorLength: 8,
          stroke: purple,
          strokeWidth: 2,
        }),
      ],
      { transform },
    )
  const gate = [
    group(
      [path(mount, { fill: 'var(--slab-back)', stroke: accent, strokeWidth: 2 })],
      plate(1.95),
    ),
    group(
      [
        path(mount, { fill: 'var(--slab)', stroke: purple, strokeWidth: 2 }),
        path(`M${left - 12} -12h${targetWidth + 24}v384h-${targetWidth + 24}Z`, {
          stroke: accent,
          strokeWidth: 3,
        }),
        rule(`translate(${left - 34} 0) rotate(90)`),
        rule(`translate(${right + 34} ${height}) rotate(-90)`),
        ...[left - 55, right + 55].flatMap((x) =>
          [-16, 376].map((y) =>
            element('circle', {
              attrs: {
                cx: x,
                cy: y,
                r: 8,
                fill: 'var(--fig-paper)',
                stroke: purple,
                'stroke-width': 2,
              },
            }),
          ),
        ),
        rect({
          x: left,
          width: targetWidth,
          fill: accent,
          'fill-opacity': 0.08,
          stroke: purple,
          'stroke-width': 4,
        }),
      ],
      plate(2),
    ),
  ]

  // The crop carries the opening from the gate to the portrait.
  const rays = [
    ...[0, height].map((y) =>
      element('polygon', {
        attrs: {
          points: [
            project([left, y, 2]),
            project([right, y, 2]),
            project([right, y, 3]),
            project([left, y, 3]),
          ].join(' '),
          fill: accent,
          'fill-opacity': 0.17,
          stroke: 'none',
        },
      }),
    ),
    ...[left, right].flatMap((x) =>
      [0, height].flatMap((y) => [
        guide(project([x, y, 1]), {
          to: project([x, y, 2]),
          stroke: purple,
          opacity: 0.55,
        }),
        path(`M${project([x, y, 2]).join(' ')}L${project([x, y, 3]).join(' ')}`, {
          stroke: accent,
          strokeWidth: 1.6,
        }),
      ]),
    ),
  ]

  const portrait = group(
    [
      photo(index, left),
      rect({ x: left, width: targetWidth, stroke: purple, 'stroke-width': 4 }),
    ],
    plate(3),
  )
  return [...gate, ...rays, portrait]
}

const size = 22
function note(label: string, at: Point, to: Point, color: string, end = false): Mark[] {
  const [x, y] = at
  const length = label.length * size * 0.62 + 6
  const [near, far] = end ? [x, x - length] : [x, x + length]
  const [start, elbow] = end || to[0] < near ? [near, far] : [near, far].reverse()
  return [
    path(`M${elbow} ${y + 18}H${start}L${to.join(' ')}`, {
      stroke: color,
      opacity: 0.65,
    }),
    point(to, { radius: 3.2, fill: color, stroke: 'none' }),
    text(label, {
      at,
      fill: color,
      attrs: { 'text-anchor': end ? 'end' : 'start', 'font-size': size },
    }),
  ]
}

const sheet = { width: cols * width, height: rows * height }

export const pipeline: Image = {
  label:
    'A strip of landscape runway frames, a frame with a gold detection box around the model, a purple gate that crops a 9:16 opening, and the portrait frame that comes out.',
  viewBox: [22, 14, 834, 416],
  // The look plays through at its own frame rate, and the gate pans with the model.
  seconds: WALK_FRAMES.length / fps,
  sources: element('defs', {
    children: [element('image', { attrs: { id: film, href: spriteUrl, ...sheet } })],
  }),
  marks: (progress) => {
    const frame =
      WALK_FRAMES[
        (still.index + Math.floor(progress * WALK_FRAMES.length)) % WALK_FRAMES.length
      ]
    const chosen = frame.boxes[frame.correctedBoxIndex]
    const left = getCropLeft(centers[frame.index], targetWidth)
    return [
      group(
        [
          ...strip(frame.index),
          detection(frame),
          ...crop(frame.index, left),
          ...note('Cut one look', [36, 374], project([470, 381, 0]), ink),
          ...note(
            'Review boxes',
            [314, 46],
            project([chosen.xMax, chosen.yMin, 1]),
            review,
          ),
          ...note(
            'Smooth & crop',
            [508, 85],
            project([left + targetWidth + 55, -16, 2]),
            purple,
          ),
          ...note('Encode MP4', [848, 154], project([left + 35, 0, 3]), ink, true),
        ],
        { class: palette },
      ),
    ]
  },
}
