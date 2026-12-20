import {
  leader,
  path,
  point,
  text,
  type Mark,
  type Point,
} from '@understudy-build/figure'
import type { Image } from './image'
import { along } from './pass'

// A railway turnout in plan. Requests arrive from the left on one track. At the
// points, the branch curves away from the main line.
const gauge = 22
const sleeper = 38
const spacing = 15
const start = -200
const end = 228
const points = -70
const radius = 260
const sweep = 0.55
const run = 190

const sin = Math.sin(sweep)
const cos = Math.cos(sweep)
// A point of the branch, `along` its straight run and `across` from its center line.
const branch = (along: number, across: number): Point => [
  points + (radius + across) * sin + along * cos,
  -radius + (radius + across) * cos - along * sin,
]
const rail = (across: number) =>
  `M${points} ${across}A${radius + across} ${radius + across} 0 0 0 ${branch(0, across).join(' ')}L${branch(run, across).join(' ')}`
// How far the branch's center line has climbed above the main line at x.
const climb = (x: number) => radius - Math.sqrt(radius ** 2 - (x - points) ** 2)

const half = gauge / 2
const reach = sleeper / 2
const curved = branch(0, 0)[0]
const timbers: string[] = []
for (let x = start + spacing / 2; x < end; x += spacing) {
  // Through the points one long timber carries both tracks.
  const top = x > points && x < curved ? -climb(x) - reach : -reach
  timbers.push(`M${x} ${reach}V${top}`)
}
for (let along = spacing / 2; along < run; along += spacing)
  timbers.push(`M${branch(along, reach).join(' ')}L${branch(along, -reach).join(' ')}`)

function station(
  name: string,
  serves: string,
  [x, y]: Point,
  tone: 'ink' | 'accent',
): Mark[] {
  return [
    text(name, {
      at: [x, y - 9],
      tone,
      attrs: { 'text-anchor': 'start', 'font-size': 17 },
    }),
    text(serves, {
      at: [x, y + 12],
      tone: 'muted',
      attrs: { 'text-anchor': 'start', 'font-size': 12 },
    }),
  ]
}

// A request rolling along the main line, then onto the branch when `switched`.
const arc = Array.from({ length: 13 }, (_, i): Point => {
  const angle = (sweep * i) / 12
  return [points + radius * Math.sin(angle), -radius + radius * Math.cos(angle)]
})
const routes = {
  main: [
    [start, 0],
    [end, 0],
  ],
  branch: [[start, 0], ...arc, branch(run, 0)],
} satisfies Record<string, Point[]>
/** A request on its way, drawn only while it travels between two moments of the pass. */
function request(
  progress: number,
  { route, from, to }: { route: keyof typeof routes; from: number; to: number },
): Mark[] {
  const share = (progress - from) / (to - from)
  if (share <= 0 || share >= 1) return []
  const tone = route === 'main' ? 'ink' : 'accent'
  return [
    point(along(routes[route], share), {
      radius: 7,
      tone,
      opacity: Math.min(1, share * 12, (1 - share) * 12),
    }),
  ]
}

export const turnout: Image = {
  label:
    'A railway turnout. Requests from the preview tab run along the main line to production. At the points, a rule switches the JavaScript and CSS onto a branch that leads to the PR build.',
  // The page's own request runs through to production, then a script takes the branch.
  seconds: 5,
  marks: (progress) => [
    path(timbers.join(''), {
      tone: 'muted',
      strokeWidth: 5,
      opacity: 0.32,
      attrs: { 'stroke-linecap': 'butt' },
    }),
    path(`M${start} ${half}H${end}M${start} ${-half}H${end}`, { strokeWidth: 2 }),
    path(rail(half) + rail(-half), { tone: 'accent', strokeWidth: 2.4 }),
    point([points, half], { radius: 4, tone: 'accent' }),
    point([points, -half], { radius: 4, tone: 'accent' }),
    ...request(progress, { route: 'main', from: 0.06, to: 0.44 }),
    ...request(progress, { route: 'branch', from: 0.52, to: 0.94 }),
    text('Preview tab', {
      at: [start, -reach - 16],
      attrs: { 'text-anchor': 'start', 'font-size': 17 },
    }),
    leader([points, half + 4], {
      to: [points + 34, reach + 40],
      label: 'Tab rule',
      tone: 'accent',
    }),
    ...station('Production', 'page, API, login', [end + 18, 0], 'ink'),
    ...station(
      'PR build',
      'JS, CSS',
      [branch(run, 0)[0] + 18, branch(run, 0)[1]],
      'accent',
    ),
  ],
}
