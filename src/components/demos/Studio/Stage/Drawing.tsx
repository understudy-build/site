import * as Fig from '@understudy-build/figure/react'
import * as space from '@understudy-build/figure/space'
import { useId, useMemo } from 'react'
import {
  add,
  fps,
  travel,
  type Shot,
  type camera,
  type observer,
  scale,
  type Point,
  type Pose,
  type XY,
} from './camera'

const accent = 'var(--accent)'
export const gold = '#f5d399'
export const white = '#f4f1e8'
const grid = Array.from(
  { length: 61 },
  (_, i) => `M${i - 30} -30v60M-30 ${i - 30}h60`,
).join('')
export const marks = Array.from({ length: 120 }, (_, i) => {
  const t = (i * Math.PI) / 60
  const r = i % 10 === 0 ? 6.36 : i % 5 === 0 ? 6.22 : 6.1
  const at = (d: number) =>
    `${(d * Math.cos(t)).toFixed(4)} ${(d * Math.sin(t)).toFixed(4)}`
  return `M${at(6)}L${at(r)}`
}).join('')

type View = ReturnType<typeof observer>
type Rig = ReturnType<typeof camera>

// Intersect the leader with the outline so it slides along edges during an orbit.
function anchor(polygon: XY[], [x, y]: XY): XY {
  const u = polygon.reduce((sum, p) => sum + p[0], 0) / polygon.length - x
  const v = polygon.reduce((sum, p) => sum + p[1], 0) / polygon.length - y
  let nearest = 1
  for (const [i, [a, b]] of polygon.entries()) {
    const [c, d] = polygon[(i + 1) % polygon.length]
    const det = u * (d - b) - v * (c - a)
    if (Math.abs(det) < 1e-8) continue
    const t = ((a - x) * (d - b) - (b - y) * (c - a)) / det
    const fraction = ((a - x) * v - (b - y) * u) / det
    if (t >= 0 && fraction >= 0 && fraction <= 1) nearest = Math.min(t, nearest)
  }
  return [+(x + nearest * u).toFixed(3), +(y + nearest * v).toFixed(3)]
}

function Note({
  at,
  to,
  title,
  detail,
  color = white,
  end = false,
}: {
  at: XY
  to: XY
  title: string
  detail: string
  color?: string
  end?: boolean
}) {
  const [x, y] = at
  const side = end ? -1 : 1
  const align = end ? 'end' : 'start'
  return (
    <g className="stage-note" data-label={title} pointerEvents="none">
      <Fig.Path
        d={`M${x} ${y + 13}h${side * 92}L${to.join(' ')}`}
        stroke={color}
        opacity={0.57}
        strokeWidth={0.9}
      />
      <Fig.Point at={to} radius={2.6} fill={color} stroke="none" />
      <Fig.Text
        at={at}
        attrs={{ 'text-anchor': align, fill: color, 'font-size': 16, 'font-weight': 600 }}
      >
        {title}
      </Fig.Text>
      <Fig.Text
        at={[x, y + 28]}
        attrs={{ 'text-anchor': align, fill: '#b9b7b2', 'font-size': 12 }}
      >
        {detail}
      </Fig.Text>
    </g>
  )
}

export const housing = space.box([1.54, 1.04, 0.79])
export const barrel = space.lathe(
  [
    [0, -0.5],
    [0.44, -0.5],
    [0.44, -0.34],
    [0.37, -0.34],
    [0.37, 0],
    [0, 0],
  ],
  { steps: 20 },
)

const display: space.Point3[] = [
  [-0.6, -0.34, 0.79],
  [0.33, -0.34, 0.79],
  [0.33, 0.34, 0.79],
  [-0.6, 0.34, 0.79],
  [-0.6, -0.34, 0.79],
]
const pathColor = 'var(--accent-on-dark)'

type CameraProps = { rig: Rig; view: View; shot: Shot | null }

function FilmCamera({ rig, view, shot }: CameraProps) {
  const path = useMemo(() => (shot ? travel(shot) : []), [shot])
  const { mark, sees } = space.view(view.scene, [
    { solid: space.place(housing, rig.body), tone: 'accent', shade: true, pitch: 0.11 },
    { solid: space.place(barrel, rig.body), tone: 'accent' },
    { wires: [display.map(space.pose(rig.body))], tone: 'accent' },
    { wires: [path], attrs: { stroke: pathColor } },
  ])
  const { eye, right, up, forward, rays } = rig
  const { project } = view
  const front = rays.map((ray) => project(add(eye, scale(ray, 2.4))))
  const tip = add(eye, add(scale(forward, 2.4), scale(up, 1.14)))
  const pointer = [
    tip,
    ...[0.63, -0.63].map((offset) =>
      add(tip, add(scale(up, -0.45), scale(right, offset))),
    ),
  ].map(project)
  return (
    <g stroke={accent} strokeWidth={1.8} fill="none" strokeLinejoin="round">
      <path
        d={`M${front.join(' ')}Z`}
        fill={accent}
        fillOpacity={0.14}
        strokeWidth={2.4}
      />
      <polygon points={pointer.join(' ')} fill={accent} />
      <Fig.Mark of={mark} />
      {path.map((point, i) =>
        i % fps === 0 && sees(point) ? (
          <Fig.Point
            key={i}
            at={view.screen(point)}
            radius={3.1}
            fill={pathColor}
            stroke="#121214"
            strokeWidth={1.2}
          />
        ) : null,
      )}
    </g>
  )
}

export function Drawing({ pose, rig, view, shot }: CameraProps & { pose: Pose }) {
  const id = useId()
  const { eye, footprint, right } = rig
  const { project, matrix } = view
  const { target } = pose
  const lamp = project(add(target, [0, 9.3, 0]))
  const focus = project(target)
  const frame = footprint.map(project)
  const wipe = 7.2 - 14.4 * pose.wipe
  const edge = anchor(frame, [712, 285])
  const corners: Point[] = [
    [-7.2, 0, -4.5],
    [7.2, 0, -4.5],
    [7.2, 0, 4.5],
    [-7.2, 0, 4.5],
  ]
  const page = anchor(corners.map(project), [712, 455])
  return (
    <Fig.Figure
      viewBox={[0, 0, 840, 500]}
      theme={{ paper: 'transparent', weight: 1.25, accent }}
      label={`A virtual camera casts four rays onto the page. The purple outline marks the film frame. The gold circle marks the light pool around the focus point.${shot ? ' Dots along the camera path mark one-second intervals.' : ''}`}
    >
      <defs>
        <radialGradient id={id + 'fade'}>
          <stop stopColor="white" offset="0.35" />
          <stop stopColor="white" stopOpacity={0} offset="1" />
        </radialGradient>
        <mask id={id + 'grid'}>
          <ellipse
            cx="420"
            cy="370"
            rx="570"
            ry="310"
            fill={`url(#${id}fade)`}
            stroke="none"
          />
        </mask>
        <radialGradient id={id + 'light'}>
          <stop stopColor="#ffe2af" stopOpacity={0.25} />
          <stop offset={0.5} stopColor="#ffd6a2" stopOpacity={0.1} />
          <stop offset={1} stopColor="#ffd49d" stopOpacity={0} />
        </radialGradient>
        <clipPath id={id + 'card'}>
          <rect x={-7.2} y={-4.5} width={14.4} height={9} rx={0.18} />
        </clipPath>
        <clipPath id={id + 'wipe'}>
          <rect x={wipe} y={-4.5} width={7.2 - wipe} height={9} />
        </clipPath>
      </defs>
      <g mask={`url(#${id}grid)`}>
        <g transform={matrix} stroke="#b7aea4">
          <path d={grid} strokeWidth={0.024} opacity={0.24} />
          <path d="M-25 0H25M0 -25V25" opacity={0.4} strokeWidth={0.032} />
          <rect
            x={-12}
            y={-8}
            width={24}
            height={16}
            fill="#121213"
            strokeWidth={0.025}
            stroke="#464542"
          />
        </g>
      </g>
      <g transform={matrix} stroke="none">
        <circle cx={target[0]} cy={target[2]} r={11} fill={`url(#${id}light)`} />
        <rect
          x={-7.25}
          y={-4.38}
          width={14.6}
          height={9.1}
          rx={0.2}
          fill="#000"
          opacity={0.75}
        />
        <g clipPath={`url(#${id}card)`}>
          <image
            href="/img/demos/stage-dark.jpg"
            x={-7.2}
            y={-4.5}
            width={14.4}
            height={9}
          />
          <image
            href="/img/demos/stage-light.jpg"
            x={-7.2}
            y={-4.5}
            width={14.4}
            height={9}
            clipPath={`url(#${id}wipe)`}
          />
          <rect
            x={-7.2}
            y={-4.5}
            width={14.4}
            height={9}
            fill="#171414"
            opacity={pose.wipe * 0.34}
          />
          {pose.wipe > 0 && pose.wipe < 1 && (
            <path d={`M${wipe} -4.5v9`} stroke={accent} strokeWidth={0.09} />
          )}
        </g>
        <rect
          x={-7.2}
          y={-4.5}
          width={14.4}
          height={9}
          rx={0.18}
          stroke="#797878"
          strokeWidth={0.032}
        />
        <g transform={`translate(${target[0]} ${target[2]})`} stroke={gold}>
          <circle r={6} strokeWidth={0.047} strokeDasharray=".09 .12" opacity={0.86} />
          <path d={marks} strokeWidth={0.032} opacity={0.79} />
          <circle r={0.58} strokeWidth={0.05} />
          <path d="M-1 0H1M0 -1V1" strokeWidth={0.042} />
        </g>
      </g>
      <g stroke={accent}>
        <polygon
          points={frame.join(' ')}
          strokeWidth={1.6}
          strokeDasharray="4 4"
          fill={accent}
          fillOpacity={0.04}
        />
        {frame.map(([x, y], i) => (
          <g key={i}>
            <Fig.Guide
              from={project(eye)}
              to={[x, y]}
              stroke={accent}
              opacity={0.6}
              strokeWidth={1.15}
            />
            <circle cx={x} cy={y} r={2.3} fill={accent} stroke="none" />
          </g>
        ))}
      </g>
      <Fig.Guide
        from={project(eye)}
        to={focus}
        opacity={0.95}
        stroke={white}
        attrs={{ 'stroke-dasharray': '4 4' }}
      />
      <Fig.Guide
        from={lamp}
        to={focus}
        opacity={0.95}
        stroke={gold}
        attrs={{ 'stroke-dasharray': '2 4' }}
      />
      <g transform={`translate(${lamp.join(' ')})`} stroke={gold}>
        <ellipse rx={32} ry={7} strokeWidth={1.5} fill={`url(#${id}light)`} />
        <ellipse rx={19} ry={4} />
        <ellipse rx={8} ry={2.4} fill={gold} />
        <ellipse rx={44} ry={22} stroke="none" fill={`url(#${id}light)`} />
      </g>
      <Fig.Guide
        from={project(add(target, scale(right, -3.4)))}
        to={project(add(target, scale(right, 3.4)))}
        stroke={white}
        opacity={1}
        strokeWidth={1.8}
      />
      <Fig.Point at={focus} radius={4} fill={white} stroke="#131313" />
      <Note
        at={view.monitorLeft ? [806, 52] : [34, 83]}
        end={view.monitorLeft}
        to={project(eye)}
        title="Film camera"
        detail={`35 mm · ${pose.elevation.toFixed(0)}°`}
        color="var(--accent-on-dark)"
      />
      <Note
        at={view.monitorLeft ? [275, 52] : [577, 52]}
        to={lamp}
        title="Key light"
        detail="Radius 6"
        end={!view.monitorLeft}
        color={gold}
      />
      <Note
        at={[804, 272]}
        to={edge}
        end
        title="Frame"
        detail="16 ∶ 9"
        color="var(--accent-on-dark)"
      />
      <Note at={[34, 407]} to={focus} title="Focus" detail="Camera target" />
      <Note at={[804, 442]} to={page} end title="Page" detail="1440 × 900" />
      <FilmCamera rig={rig} view={view} shot={shot} />
    </Fig.Figure>
  )
}
