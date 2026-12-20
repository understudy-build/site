import { readFileSync } from 'node:fs'
import { element, group, guide, path, point, text } from '@understudy-build/figure'
import * as space from '@understudy-build/figure/space'
import {
  add,
  camera,
  fps,
  observer,
  sample,
  scale,
  travel,
  type XY,
} from '~/components/demos/Studio/Stage/camera'
import {
  barrel,
  gold,
  housing,
  marks,
  white,
} from '~/components/demos/Studio/Stage/Drawing'
import type { Image } from './png'

const accent = '#896cff'
const lilac = '#ac98ff'

// Two seconds into the article's sweep, seen from where its stage opens.
const pose = sample('Sweep', 2 * fps)
const rig = camera(pose)
const view = observer({ azimuth: 34, elevation: 29 }, rig.eye)
const { project } = view
const [tx, , tz] = pose.target
const eye = project(rig.eye)
const focus = project(pose.target)
const lamp = project(add(pose.target, [0, 9.3, 0]))
const film = rig.footprint.map(project)

const stop = (offset: number, color: string, opacity: number) =>
  element('stop', { attrs: { offset, 'stop-color': color, 'stop-opacity': opacity } })
const page = { x: -7.2, y: -4.5, width: 14.4, height: 9 }

const defs = element('defs', {
  children: [
    element('radialGradient', {
      attrs: { id: 'stage-light' },
      children: [
        stop(0, '#ffe2af', 0.25),
        stop(0.5, '#ffd6a2', 0.1),
        stop(1, '#ffd49d', 0),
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
const screenshot =
  'data:image/jpeg;base64,' +
  readFileSync('public/img/demos/stage-dark.jpg').toString('base64')

// The floor, in world units: the page lies flat and the light pool sits on it.
const floor = group(
  [
    element('rect', {
      attrs: {
        x: -12,
        y: -8,
        width: 24,
        height: 16,
        fill: '#121213',
        stroke: '#464542',
        'stroke-width': 0.025,
      },
    }),
    path(grid, { stroke: '#b7aea4', strokeWidth: 0.024, opacity: 0.24 }),
    element('circle', { attrs: { cx: tx, cy: tz, r: 11, fill: glow, stroke: 'none' } }),
    element('image', {
      attrs: { ...page, href: screenshot, 'clip-path': 'url(#stage-page)' },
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
const lampMarks = group(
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
const body = space.view(view.scene, [
  { solid: space.place(housing, rig.body), tone: 'accent', shade: true, pitch: 0.11 },
  { solid: space.place(barrel, rig.body), tone: 'accent' },
  { wires: [track], attrs: { stroke: lilac } },
])
// The near end of the view cone, 2.4 units in front of the lens.
const near = rig.rays.map((ray) => project(add(rig.eye, scale(ray, 2.4))))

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
  marks: [
    defs,
    floor,
    outline(film, {
      'stroke-width': 1.6,
      'stroke-dasharray': '4 4',
      'fill-opacity': 0.04,
    }),
    ...film.flatMap((corner) => [
      guide(eye, { to: corner, stroke: accent, opacity: 0.6, strokeWidth: 1.15 }),
      point(corner, { radius: 2.3, fill: accent, stroke: 'none' }),
    ]),
    guide(eye, { to: focus, stroke: white, opacity: 0.95, dashed: true }),
    guide(lamp, { to: focus, stroke: gold, opacity: 0.95, dashed: true }),
    lampMarks,
    point(focus, { radius: 4, fill: white, stroke: '#131313' }),
    outline(near, { 'stroke-width': 2.4, 'fill-opacity': 0.14 }),
    group([body.mark], { 'stroke-width': 1.8 }),
    ...track.flatMap((at, i) =>
      i % fps === 0 && body.sees(at)
        ? [point(view.screen(at), { radius: 3.1, fill: lilac, stroke: '#121214' })]
        : [],
    ),
    ...note('Film camera', [34, 83], eye, lilac),
    ...note('Key light', [577, 52], lamp, gold),
    ...note('Frame', [804, 272], film[1], lilac, true),
    ...note('Page', [804, 442], project([7.2, 0, 4.5]), white, true),
  ],
}
