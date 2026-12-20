import { projection, type Point } from '@understudy-build/figure'
import * as Fig from '@understudy-build/figure/react'
import { motion, useReducedMotion } from 'motion/react'
import { useId, type ReactNode } from 'react'
import { useHydrated } from '~/hooks/useHydrated'
import { gaussianSmoothing, getCropLeft } from './camera'
import { WALK_DEMO_META, WALK_FRAMES } from './runwayData'
import { walkCenters } from './walk'

const { width, height, targetWidth, cols, rows, spriteUrl } = WALK_DEMO_META
export const frame = WALK_FRAMES[31]
export const chosen = frame.boxes[frame.correctedBoxIndex]
const centers = gaussianSmoothing(walkCenters(() => true))
export const left = getCropLeft(centers[frame.index], targetWidth)
export const right = left + targetWidth
export const gold = '#f6d195'
export const ivory = '#f3efe6'
const purple = 'var(--accent-on-dark)'
const accent = 'var(--accent)'
export const dark = '#151516'

const grid = Array.from(
  { length: 49 },
  (_, i) => `M${i * 40 - 960} -960v1920M-960 ${i * 40 - 960}h1920`,
).join('')

export type Job = 'New look' | 'Box fix' | 'Re-export'

function scene(narrow: boolean) {
  const [w, h] = narrow ? [420, 725] : [880, 504]
  const [dx, dy, sy] = narrow ? [0.32, -0.1, 0.34] : [0.36, -0.16, 0.49]
  const project = projection({
    origin: narrow ? [30, 115] : [64, 154],
    x: [dx, dy],
    y: [0, sy],
    z: narrow ? [56, 146] : [191, 43],
  })
  const matrix = (layer: number) =>
    `matrix(${dx} ${dy} 0 ${sy} ${project([0, 0, layer]).join(' ')})`
  return { w, h, project, matrix }
}

type View = ReturnType<typeof scene>
type Layer = { view: View; id: string }

function Photo({ id, index }: { id: string; index: number }) {
  return (
    <svg aria-hidden="true" width={width} height={height} overflow="hidden">
      <use
        href={`#${id}`}
        x={-(index % cols) * width}
        y={-Math.floor(index / cols) * height}
      />
    </svg>
  )
}

const perforations = Array.from(
  { length: 32 },
  (_, i) => `M${4 + i * 20} -15h12v9h-12ZM${4 + i * 20} 366h12v9h-12Z`,
).join('')

function Film({ id, view }: Layer) {
  return (
    <>
      {[-2, -1, 0].map((n) => (
        <g key={n} transform={view.matrix(n * 0.085)} opacity={1 + n * 0.26}>
          <rect
            y={-21}
            width={width}
            height={height + 42}
            fill="#101012"
            stroke="#bab7b0"
            strokeWidth={2}
          />
          <path d={perforations} fill="#bcb8af" stroke="none" />
          <Photo id={id} index={frame.index + n} />
          <rect
            width={width}
            height={height}
            stroke={ivory}
            strokeOpacity={0.6}
            strokeWidth={1.6}
            fill="none"
          />
        </g>
      ))}
    </>
  )
}

function Detection({ id, view }: Layer) {
  const { xMin, yMin, xMax, yMax } = chosen
  const cx = (xMin + xMax) / 2
  return (
    <g transform={view.matrix(1)}>
      <rect
        width={width}
        height={height}
        stroke="#b3afa7"
        strokeWidth={2}
        fill="#1e1e1f"
        fillOpacity={0.92}
      />
      <g opacity={0.36}>
        <Photo id={id} index={frame.index} />
      </g>
      <g fill="none" stroke={ivory} strokeWidth={2} strokeDasharray="9 6" opacity={0.75}>
        {frame.boxes
          .filter((box) => box !== chosen)
          .map((box) => (
            <rect
              key={box.xMin}
              x={box.xMin}
              y={box.yMin}
              width={box.xMax - box.xMin}
              height={box.yMax - box.yMin}
            />
          ))}
      </g>
      <rect
        x={xMin}
        y={yMin}
        width={xMax - xMin}
        height={yMax - yMin}
        fill={gold}
        fillOpacity={0.14}
        stroke={gold}
        strokeWidth={4}
      />
      <path
        d={`M${cx} -24V384M${cx - 38} 180h76`}
        stroke={gold}
        strokeWidth={2}
        strokeDasharray="7 6"
      />
      <Fig.Point at={[cx, 180]} fill={gold} stroke={dark} radius={8} />
    </g>
  )
}

function Gate({ view }: { view: View }) {
  const plate = `M${left - 78} -39h${targetWidth + 156}v438h-${targetWidth + 156}ZM${left} 0v360h${targetWidth}V0Z`
  return (
    <>
      <g transform={view.matrix(1.95)}>
        <path d={plate} fill="#0c0b11" stroke={accent} strokeWidth={2} />
      </g>
      <g transform={view.matrix(2)}>
        <g>
          <path d={plate} fill="#292537" stroke={purple} strokeWidth={2} />
          <path
            d={`M${left - 12} -12h${targetWidth + 24}v384h-${targetWidth + 24}Z`}
            stroke={accent}
            strokeWidth={3}
            fill="none"
          />
          <g transform={`translate(${left - 34} 0) rotate(90)`}>
            <Fig.Scale
              kind="linear"
              from={[0, 0]}
              length={height}
              major={5}
              steps={40}
              majorLength={22}
              minorLength={8}
              stroke={purple}
              strokeWidth={2}
            />
          </g>
          <g transform={`translate(${right + 34} ${height}) rotate(-90)`}>
            <Fig.Scale
              kind="linear"
              from={[0, 0]}
              length={height}
              major={5}
              steps={40}
              majorLength={22}
              minorLength={8}
              stroke={purple}
              strokeWidth={2}
            />
          </g>
          {[left - 55, right + 55].flatMap((x) =>
            [-16, 376].map((y) => (
              <circle
                key={x + '-' + y}
                cx={x}
                cy={y}
                r={8}
                fill={dark}
                stroke={purple}
                strokeWidth={2}
              />
            )),
          )}
        </g>
        <rect
          x={left}
          width={targetWidth}
          height={height}
          fill={accent}
          fillOpacity={0.08}
          stroke={purple}
          strokeWidth={4}
        />
      </g>
    </>
  )
}

function Rays({ view }: { view: View }) {
  const { project } = view
  return (
    <g>
      {[0, height].map((y) => {
        const points = [
          project([left, y, 2]),
          project([right, y, 2]),
          project([right, y, 3]),
          project([left, y, 3]),
        ]
        return (
          <polygon
            key={y}
            points={points.join(' ')}
            fill={accent}
            fillOpacity={0.17}
            stroke="none"
          />
        )
      })}
      {[left, right].flatMap((x) =>
        [0, height].map((y) => (
          <g key={x + '-' + y}>
            <Fig.Guide
              from={project([x, y, 1])}
              to={project([x, y, 2])}
              stroke={purple}
              opacity={0.55}
            />
            <Fig.Path
              d={`M${project([x, y, 2]).join(' ')}L${project([x, y, 3]).join(' ')}`}
              stroke={accent}
              strokeWidth={1.6}
            />
          </g>
        )),
      )}
    </g>
  )
}

function Legend({
  at,
  to,
  label,
  note,
  color = ivory,
  narrow,
  end = false,
}: {
  at: Point
  to: Point
  label: string
  note: string
  color?: string
  end?: boolean
  narrow: boolean
}) {
  const [x, y] = at
  const align = end ? 'end' : 'start'
  const titleSize = narrow ? 18 : 16
  const noteSize = narrow ? 16 : 13
  const length = Math.max(label.length * titleSize, note.length * noteSize) * 0.62 + 6
  const [x0, x1] = end ? [x - length, x] : [x, x + length]
  const [start, elbow] = end || to[0] < x0 ? [x1, x0] : [x0, x1]
  return (
    <g>
      <Fig.Path
        d={`M${start} ${y + 14}H${elbow}L${to.join(' ')}`}
        stroke={color}
        opacity={0.65}
      />
      <Fig.Point at={to} radius={2.8} fill={color} stroke="none" />
      <Fig.Text
        at={at}
        attrs={{
          'text-anchor': align,
          fill: color,
          'font-size': titleSize,
          'font-weight': 600,
        }}
      >
        {label}
      </Fig.Text>
      <Fig.Text
        at={[x, y + 32]}
        attrs={{ 'text-anchor': align, fill: '#c0bcb6', 'font-size': noteSize }}
      >
        {note}
      </Fig.Text>
    </g>
  )
}

function Notes({ view, narrow, job }: { view: View; narrow: boolean; job: Job }) {
  const reduced = useReducedMotion()
  const hydrated = useHydrated()
  const { project } = view
  const a = project([80, 381, 0])
  const b = project([320, 360, 3])

  const c: Point = narrow ? [20, 625] : [710, 472]
  const d: Point = narrow ? [20, 279] : [159, 372]
  const audio = `M${[a, d, c, b].join('L')}`
  const [boxLabel, boxNote] = {
    'New look': ['Review boxes', 'YOLOv10'],
    'Box fix': ['Edit box', 'Back office'],
    'Re-export': ['Saved boxes', 'Turso'],
  }[job]
  const fresh = job === 'New look'
  const exportOnly = job === 'Re-export'
  return (
    <>
      <Fig.Path
        d={audio}
        stroke={gold}
        strokeWidth={1.5}
        attrs={{ 'stroke-dasharray': '5 5' }}
      />
      {hydrated && !reduced && (
        <motion.path
          key={job}
          d={audio}
          stroke={gold}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0, pathOffset: 0 }}
          animate={{ pathLength: [0, 0.08, 0.08, 0], pathOffset: [0, 0, 0.92, 1] }}
          transition={{ duration: 0.95, ease: 'linear', times: [0, 0.08, 0.92, 1] }}
        />
      )}
      <Fig.Point at={a} radius={3} fill={gold} stroke="none" />
      <Fig.Point at={b} radius={3} fill={gold} stroke="none" />
      <Legend
        narrow={narrow}
        at={narrow ? [400, 26] : [30, 32]}
        end={narrow}
        to={project([narrow ? 599 : 475, -9, 0])}
        label={fresh ? 'Cut one look' : 'Saved frames'}
        note={fresh ? '16:9 · JPEGs' : 'S3 · 16:9'}
      />
      <Legend
        narrow={narrow}
        at={narrow ? [400, 158] : [314, 46]}
        end={narrow}
        to={project([chosen.xMax, chosen.yMin, 1])}
        label={boxLabel}
        note={boxNote}
        color={exportOnly ? ivory : gold}
      />
      <Legend
        narrow={narrow}
        at={narrow ? [38, 421] : [508, 85]}
        to={project([narrow ? left - 55 : right + 55, -16, 2])}
        label={exportOnly ? 'Saved crops' : narrow ? 'Crop to 9:16' : 'Smooth & crop'}
        note={exportOnly ? 'S3 · 9:16' : 'Gaussian pan'}
        color={exportOnly ? ivory : purple}
      />
      <Legend
        narrow={narrow}
        at={narrow ? [104, 669] : [848, 154]}
        end={!narrow}
        to={project([narrow ? left : left + 35, narrow ? height : 0, 3])}
        label="Encode MP4"
        note="9:16 · ffmpeg"
      />
      <Legend
        narrow={narrow}
        at={narrow ? [45, 535] : [31, 431]}
        to={narrow ? [20, 520] : [324, 402]}
        label="Trim audio"
        note="From the clip"
        color={gold}
      />
    </>
  )
}

function Stage({ saved, children }: { saved: boolean; children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.g
      initial={false}
      animate={{ opacity: saved ? 0.24 : 1 }}
      transition={{ duration: reduced ? 0 : 0.32 }}
    >
      {children}
    </motion.g>
  )
}

export function PipelinePlates({ narrow, job }: { narrow: boolean; job: Job }) {
  const id = 'film-' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const view = scene(narrow)
  const { w, h } = view
  return (
    <div className={narrow ? 'pipeline-tall' : 'pipeline-wide'}>
      <Fig.Figure
        viewBox={[0, 0, w, h]}
        theme={{ paper: 'transparent', weight: 1, ink: ivory, accent }}
        label={`${job}. The gold box marks the model. The purple opening takes a portrait slice of the landscape frame. Audio bypasses the crop and rejoins the picture at export.`}
      >
        <defs>
          <image
            id={id}
            href={spriteUrl}
            width={width * cols}
            height={height * rows}
            preserveAspectRatio="none"
          />
          <radialGradient id={id + 'fade'}>
            <stop offset={0} stopColor="white" />
            <stop offset={1} stopColor="white" stopOpacity={0} />
          </radialGradient>
          <mask id={id + 'mask'}>
            <ellipse
              cx={w / 2}
              cy={h * 0.6}
              rx={w * 0.8}
              ry={h * 0.58}
              fill={`url(#${id}fade)`}
              stroke="none"
            />
          </mask>
        </defs>
        <g mask={`url(#${id}mask)`} opacity={0.14}>
          <path
            transform={`matrix(.75 -.33 .85 .19 ${w / 2} ${h / 2})`}
            d={grid}
            stroke={ivory}
            strokeWidth={1.1}
            fill="none"
          />
        </g>
        <Stage saved={job !== 'New look'}>
          <Film id={id} view={view} />
        </Stage>
        <Stage saved={job === 'Re-export'}>
          <Detection id={id} view={view} />
          <Gate view={view} />
          <Rays view={view} />
        </Stage>
        <g transform={view.matrix(3)}>
          <svg
            aria-hidden="true"
            x={left}
            width={targetWidth}
            height={height}
            viewBox={`${left} 0 ${targetWidth} ${height}`}
            overflow="hidden"
          >
            <Photo id={id} index={frame.index} />
          </svg>
          <rect
            x={left}
            width={targetWidth}
            height={height}
            fill="none"
            stroke={purple}
            strokeWidth={4}
          />
        </g>
        <Notes view={view} narrow={narrow} job={job} />
      </Fig.Figure>
    </div>
  )
}
