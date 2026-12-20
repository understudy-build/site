import {
  guide,
  path,
  point,
  projection,
  text,
  type Mark,
  type Point,
} from '@understudy-build/figure'
import type { Image } from './image'
import { mix, swing } from './pass'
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
}
const root: Part = { name: 'Root', u: [-100, 100], v: [-76, 76], z: 0, thick: 8 }
const panel: Part = { name: 'Panel', u: [-88, 88], v: [-22, 64], z: 70, thick: 6 }
const header: Part = { name: 'Header', u: [-88, 88], v: [-64, -30], z: 134, thick: 6 }
const icon: Part = { name: 'Icon', u: [50, 76], v: [-60, -34], z: 190, thick: 4 }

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

interface Placing {
  z?: number
  onto?: number
  /** The lines drawn on the part's top face, as path data. */
  detail?: (part: Part) => string
  accent?: boolean
}

/**
 * A part at the height it has reached above the part it lands `onto`. Its label stays where the
 * exploded view puts it.
 */
function part(
  exploded: Part,
  { z = exploded.z, onto = 0, detail = () => '', accent = false }: Placing = {},
): Mark[] {
  const part = { ...exploded, z }
  const [a, b, c, d] = corners(part)
  const row = corners(exploded)[2][1]
  const drop = ([x, y]: Point, by: number): Point => [x, y + by]
  const tone = accent ? 'accent' : 'ink'
  const fall = z - part.thick - onto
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
        fill: accent ? 'var(--fig-accent)' : 'var(--panel-2)',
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
    path(detail(part), { tone, opacity: 0.7, strokeWidth: 1.6 }),
    path(line([c, [c[0] + 18, row], [labels, row]]), {
      tone,
      strokeWidth: accent ? 2 : 1,
    }),
    point(c, { radius: accent ? 4 : 2.5, tone }),
    text(`Accordion.${part.name}`, {
      at: [labels + 10, row],
      tone,
      attrs: { 'font-size': 17, 'text-anchor': 'start' },
    }),
  ]
}

export const accordion: Image = {
  label:
    'An accordion exploded into its parts: the root at the base, which holds the shared context, then the panel, the header and the icon above it.',
  seconds: 5,
  marks: (progress) => {
    // The parts drop into place on the root, hold as one accordion, and lift apart again.
    const seated = swing(progress, [0.1, 0.4, 0.6, 0.9])
    const rest = (part: Part, onto = 0) => mix([part.z, onto + part.thick], seated)
    const top = rest(header)
    return [
      ...part(root, { accent: true }),
      text('shared context', {
        at: [labels + 10, corners(root)[2][1] + 21],
        tone: 'muted',
        attrs: { 'font-size': 13, 'text-anchor': 'start' },
      }),
      ...part(panel, {
        z: rest(panel),
        detail: (panel) =>
          rule(panel, [-72, -2], [72, -2]) +
          rule(panel, [-72, 20], [72, 20]) +
          rule(panel, [-72, 42], [10, 42]),
      }),
      ...part(header, {
        z: top,
        detail: (header) => rule(header, [-72, -47], [8, -47]),
      }),
      path(line(corners({ ...icon, z: top })) + 'Z', {
        opacity: 0.6,
        attrs: { 'stroke-dasharray': '3 3' },
      }),
      ...part(icon, {
        z: rest(icon, top),
        onto: top,
        detail: ({ z }) =>
          line([project([56, -50, z]), project([63, -43, z]), project([70, -50, z])]),
      }),
    ]
  },
}
