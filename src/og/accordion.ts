import {
  guide,
  path,
  point,
  projection,
  text,
  type Mark,
  type Point,
} from '@understudy-build/figure'
import type { Image } from './png'
import { line } from './shapes'

// The accordion of the post, exploded into the components a consumer composes.
const project = projection({ x: [1, -0.36], y: [1, 0.36], z: [0, -1] })

interface Part {
  name: string
  /** The part's span across and down the accordion, then its height above the root. */
  u: [number, number]
  v: [number, number]
  z: number
  thick: number
  /** The height of the part it lands on. */
  onto: number
}
const root: Part = { name: 'Root', u: [-100, 100], v: [-76, 76], z: 0, thick: 8, onto: 0 }
const panel: Part = {
  name: 'Panel',
  u: [-88, 88],
  v: [-22, 64],
  z: 70,
  thick: 6,
  onto: 0,
}
const header: Part = {
  name: 'Header',
  u: [-88, 88],
  v: [-64, -30],
  z: 134,
  thick: 6,
  onto: 0,
}
const icon: Part = {
  name: 'Icon',
  u: [50, 76],
  v: [-60, -34],
  z: 190,
  thick: 4,
  onto: header.z,
}

const corners = ({ u, v, z }: Part): Point[] =>
  [
    [u[0], v[0]],
    [u[1], v[0]],
    [u[1], v[1]],
    [u[0], v[1]],
  ].map(([x, y]) => project([x, y, z]))
// A line drawn on the top face of a part.
const rule = ({ z }: Part, from: [number, number], to: [number, number]) =>
  line([project([...from, z]), project([...to, z])])

const labels = 232

function part(part: Part, detail: string, accent = false): Mark[] {
  const [a, b, c, d] = corners(part)
  const drop = ([x, y]: Point, by: number): Point => [x, y + by]
  const tone = accent ? 'accent' : 'ink'
  const fall = part.z - part.thick - part.onto
  return [
    ...(fall > 0
      ? [a, c, d].map((corner) =>
          guide(drop(corner, part.thick), {
            to: drop(corner, part.thick + fall),
            dashed: true,
          }),
        )
      : []),
    path(
      line([a, d, c, drop(c, part.thick), drop(d, part.thick), drop(a, part.thick)]) +
        'Z',
      {
        tone,
        fill: accent ? 'var(--fig-accent)' : '#212121',
      },
    ),
    path(line([a, b, c, d]) + 'Z', {
      tone,
      fill: 'var(--fig-paper)',
      strokeWidth: accent ? 2 : 1.4,
    }),
    ...(accent
      ? [
          path(line([a, b, c, d]) + 'Z', {
            fill: 'var(--fig-accent)',
            stroke: 'none',
            opacity: 0.16,
          }),
        ]
      : []),
    path(detail, { tone, opacity: 0.7, strokeWidth: 1.6 }),
    path(`M${c.join(' ')}H${labels}`, { tone, strokeWidth: accent ? 2 : 1 }),
    point(c, { radius: accent ? 4 : 2.5, tone }),
    text(`Accordion.${part.name}`, {
      at: [labels + 10, c[1]],
      tone,
      attrs: { 'font-size': 17, 'text-anchor': 'start' },
    }),
  ]
}

const seat = corners({ ...icon, z: header.z })

export const accordion: Image = {
  label:
    'An accordion exploded into its parts: the root at the base, which holds the shared context, then the panel, the header and the icon above it.',
  marks: [
    ...part(root, '', true),
    text('shared context', {
      at: [labels + 10, corners(root)[2][1] + 21],
      tone: 'muted',
      attrs: { 'font-size': 13, 'text-anchor': 'start' },
    }),
    ...part(
      panel,
      rule(panel, [-72, -2], [72, -2]) +
        rule(panel, [-72, 20], [72, 20]) +
        rule(panel, [-72, 42], [10, 42]),
    ),
    ...part(header, rule(header, [-72, -47], [8, -47])),
    path(line(seat) + 'Z', { opacity: 0.6, attrs: { 'stroke-dasharray': '3 3' } }),
    ...part(
      icon,
      line([
        project([56, -50, icon.z]),
        project([63, -43, icon.z]),
        project([70, -50, icon.z]),
      ]),
    ),
  ],
}
