import { element, group, guide, path, point, text } from '@understudy-build/figure'
import * as space from '@understudy-build/figure/space'
import {
  add,
  camera,
  duration,
  fps,
  observer,
  sample,
  scale,
  travel,
  type XY,
} from '~/components/demos/Studio/Stage/camera'
import { barrel, housing, marks } from '~/components/demos/Studio/Stage/props'
import type { Image } from './image'

const accent = 'var(--fig-accent)'
const ink = 'var(--fig-ink)'
const paper = 'var(--fig-paper)'
// The colors the page's theme has no name for, light then dark: the camera's path and labels,
// the key light, its pool, and the floor with its edge.
const palette =
  '[--lens:var(--accent)] [--key:#8a5a00] [--pool:#f0a93c] [--floor:#ebe6dc] [--floor-edge:#a39b8d] dark:[--lens:#ac98ff] dark:[--key:#f5d399] dark:[--pool:#ffe2af] dark:[--floor:#121213] dark:[--floor-edge:#464542]'
const lilac = 'var(--lens)'
const gold = 'var(--key)'

// Two seconds into the article's sweep, seen from where its stage opens.
const still = 2
const view = observer(
  { azimuth: 34, elevation: 29 },
  camera(sample('Sweep', still * fps)).eye,
)
const { project } = view
// The sweep starts and ends at rest, so the pass runs it to its end, back to its start, and
// forward again to the still.
const sweep = duration.Sweep
const time = (progress: number) => {
  const at = (still + progress * 2 * sweep) % (2 * sweep)
  return at < sweep ? at : 2 * sweep - at
}

const stop = (offset: number, color: string, opacity: number) =>
  element('stop', { attrs: { offset, 'stop-color': color, 'stop-opacity': opacity } })
/** Where the page lies on the floor, in world units. */
export const page = { x: -7.2, y: -4.5, width: 14.4, height: 9 }

const defs = element('defs', {
  children: [
    element('radialGradient', {
      attrs: { id: 'stage-light' },
      children: [
        stop(0, 'var(--pool)', 0.25),
        stop(0.5, 'var(--pool)', 0.1),
        stop(1, 'var(--pool)', 0),
      ],
    }),
    element('clipPath', {
      attrs: { id: 'stage-page' },
      children: [element('rect', { attrs: { ...page, rx: 0.18 } })],
    }),
  ],
})
const glow = 'url(#stage-light)'

const grid = Array.from({ length: 25 }, (_, i) => `M${i - 12} -8v16`)
  .concat(Array.from({ length: 17 }, (_, i) => `M-12 ${i - 8}h24`))
  .join('')
/** The ids of the screenshot under the camera, one for each theme of the page. */
export const shots = { light: 'stage-shot-light', dark: 'stage-shot-dark' }

// The floor, in world units: the page lies flat and the light pool sits on it.
const floor = ([tx, , tz]: readonly [number, number, number]) =>
  group(
    [
      element('rect', {
        attrs: {
          x: -12,
          y: -8,
          width: 24,
          height: 16,
          fill: 'var(--floor)',
          stroke: 'var(--floor-edge)',
          'stroke-width': 0.025,
        },
      }),
      path(grid, { tone: 'muted', strokeWidth: 0.024, opacity: 0.24 }),
      element('circle', { attrs: { cx: tx, cy: tz, r: 11, fill: glow, stroke: 'none' } }),
      // A PNG has no page CSS to hide either one, so the dark screenshot goes on top.
      element('use', {
        attrs: {
          href: `#${shots.light}`,
          class: 'dark:hidden',
          'clip-path': 'url(#stage-page)',
        },
      }),
      element('use', {
        attrs: {
          href: `#${shots.dark}`,
          class: 'hidden dark:block',
          'clip-path': 'url(#stage-page)',
        },
      }),
      element('rect', {
        attrs: { ...page, rx: 0.18, stroke: '#797878', 'stroke-width': 0.032 },
      }),
      group(
        [
          element('circle', {
            attrs: {
              r: 6,
              'stroke-width': 0.047,
              'stroke-dasharray': '.09 .12',
              opacity: 0.86,
            },
          }),
          path(marks, { stroke: gold, strokeWidth: 0.032, opacity: 0.79 }),
          element('circle', { attrs: { r: 0.58, 'stroke-width': 0.05 } }),
          path('M-1 0H1M0 -1V1', { stroke: gold, strokeWidth: 0.042 }),
        ],
        { transform: `translate(${tx} ${tz})`, stroke: gold },
      ),
    ],
    { transform: view.matrix },
  )

const ellipse = (attrs: Record<string, string | number>) => element('ellipse', { attrs })
const light = (lamp: XY) =>
  group(
    [
      ellipse({ rx: 44, ry: 22, stroke: 'none', fill: glow }),
      ellipse({ rx: 32, ry: 7, 'stroke-width': 1.5, fill: glow }),
      ellipse({ rx: 19, ry: 4 }),
      ellipse({ rx: 8, ry: 2.4, fill: gold }),
    ],
    { transform: `translate(${lamp.join(' ')})`, stroke: gold },
  )
const outline = (corners: XY[], attrs: Record<string, string | number>) =>
  element('polygon', {
    attrs: { points: corners.join(' '), stroke: accent, fill: accent, ...attrs },
  })

const track = travel('Sweep')

function note(label: string, at: XY, to: XY, color: string, end = false) {
  const [x, y] = at
  const side = end ? -1 : 1
  return [
    path(`M${x} ${y + 20}h${side * label.length * 15.6}L${to.join(' ')}`, {
      stroke: color,
      opacity: 0.57,
    }),
    point(to, { radius: 3, fill: color, stroke: 'none' }),
    text(label, {
      at,
      fill: color,
      attrs: { 'font-size': 26, 'text-anchor': end ? 'end' : 'start' },
    }),
  ]
}

export const stage: Image = {
  label:
    'A virtual camera above a flat screenshot casts four rays that outline the film frame. A key light draws a gold pool around the focus point.',
  seconds: 2 * sweep,
  marks: (progress) => {
    const pose = sample('Sweep', time(progress) * fps)
    const rig = camera(pose)
    const eye = project(rig.eye)
    const focus = project(pose.target)
    const lamp = project(add(pose.target, [0, 9.3, 0]))
    const film = rig.footprint.map(project)
    const body = space.view(view.scene, [
      { solid: space.place(housing, rig.body), tone: 'accent', shade: true, pitch: 0.11 },
      { solid: space.place(barrel, rig.body), tone: 'accent' },
      { wires: [track], attrs: { stroke: lilac } },
    ])
    // The near end of the view cone, 2.4 units in front of the lens.
    const near = rig.rays.map((ray) => project(add(rig.eye, scale(ray, 2.4))))
    return [
      group(
        [
          defs,
          floor(pose.target),
          outline(film, {
            'stroke-width': 1.6,
            'stroke-dasharray': '4 4',
            'fill-opacity': 0.04,
          }),
          ...film.flatMap((corner) => [
            guide(eye, { to: corner, stroke: accent, opacity: 0.6, strokeWidth: 1.15 }),
            point(corner, { radius: 2.3, fill: accent, stroke: 'none' }),
          ]),
          guide(eye, { to: focus, stroke: ink, opacity: 0.95, dashed: true }),
          guide(lamp, { to: focus, stroke: gold, opacity: 0.95, dashed: true }),
          light(lamp),
          point(focus, { radius: 4, fill: ink, stroke: paper }),
          outline(near, { 'stroke-width': 2.4, 'fill-opacity': 0.14 }),
          group([body.mark], { 'stroke-width': 1.8 }),
          ...track.flatMap((at, i) =>
            i % fps === 0 && body.sees(at)
              ? [point(view.screen(at), { radius: 3.1, fill: lilac, stroke: paper })]
              : [],
          ),
          ...note('Film camera', [34, 83], eye, lilac),
          ...note('Key light', [577, 52], lamp, gold),
          ...note('Frame', [804, 272], film[1], lilac, true),
          ...note('Page', [804, 442], project([7.2, 0, 4.5]), ink, true),
        ],
        { class: palette },
      ),
    ]
  },
}
