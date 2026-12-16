import { Children, createContext, useContext, useId, type ReactNode } from 'react'

export type XY = readonly [number, number]
export const turn = Math.PI * 2

export function polar(
  [x, y]: XY,
  { angle, radius, aspect = 1 }: { angle: number; radius: number; aspect?: number },
): XY {
  return [x + radius * Math.cos(angle), y + radius * aspect * Math.sin(angle)]
}

export function project([x, y, z]: readonly [number, number, number], origin: XY): XY {
  return [origin[0] + x + y, origin[1] - 0.29 * x + 0.44 * y - z]
}

const Numbering = createContext(1)
export function Gallery({ children }: { children: ReactNode }) {
  return Children.map(children, (child, i) => (
    <Numbering.Provider value={i + 1}>{child}</Numbering.Provider>
  ))
}

export function Plate({
  title,
  caption,
  controls,
  children,
}: {
  title: string
  caption: ReactNode
  controls?: ReactNode
  children: ReactNode
}) {
  const number = String(useContext(Numbering)).padStart(2, '0')
  return (
    <figure className="plate" id={'fig-' + number}>
      <header>
        <h2>{title}</h2>
        <div className="controls">{controls}</div>
      </header>
      {children}
      <figcaption>
        <a href={'#fig-' + number}>fig. {number}</a>
        <span aria-live="polite">{caption}</span>
      </figcaption>
    </figure>
  )
}

const Arrow = createContext('')
export function Drawing({
  description,
  height = 300,
  children,
}: {
  description: string
  height?: number
  children: ReactNode
}) {
  const id = 'head' + useId().replace(/\W/g, '')
  return (
    <svg
      className="drawing"
      viewBox={'0 0 720 ' + height}
      role="img"
      aria-label={description}
    >
      <defs>
        <marker
          id={id}
          markerWidth="8"
          markerHeight="8"
          refX="7"
          refY="4"
          orient="auto-start-reverse"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 0L7 4 0 8" stroke="context-stroke" strokeWidth="1.25" fill="none" />
        </marker>
      </defs>
      <Arrow.Provider value={'url(#' + id + ')'}>{children}</Arrow.Provider>
    </svg>
  )
}

export function Guide({
  from,
  to,
  dashed = false,
}: {
  from: XY
  to: XY
  dashed?: boolean
}) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      className={dashed ? 'guide dashed' : 'guide'}
    />
  )
}

export function Path({
  d,
  role = 'outline',
  arrow = false,
}: {
  d: string
  role?: 'outline' | 'trace' | 'hidden' | 'guide'
  arrow?: boolean
}) {
  const marker = useContext(Arrow)
  return <path className={role} d={d} markerEnd={arrow ? marker : undefined} />
}

export function Point({
  at: [x, y],
  r = 3,
  open = false,
}: {
  at: XY
  r?: number
  open?: boolean
}) {
  return <circle cx={x} cy={y} r={r} className={open ? 'open' : 'dot'} />
}

export function Dimension({
  from,
  to,
  label,
  offset,
}: {
  from: XY
  to: XY
  label: string
  offset: number
}) {
  const dx = to[0] - from[0],
    dy = to[1] - from[1]
  const angle = (Math.atan2(dy, dx) * 360) / turn
  const length = Math.hypot(dx, dy)
  const marker = useContext(Arrow)
  return (
    <g transform={`translate(${from.join(' ')}) rotate(${angle})`}>
      {[0, length].map((x) => (
        <Guide key={x} from={[x, 0]} to={[x, offset + 5 * Math.sign(offset)]} />
      ))}
      <path d={`M0 ${offset}h${length}`} markerStart={marker} markerEnd={marker} />
      <text className="halo" x={length / 2} y={offset + 4}>
        {label}
      </text>
    </g>
  )
}

export function Leader({ at, to, label }: { at: XY; to: XY; label: string }) {
  const right = to[0] > at[0]
  const start =
    to[0] +
    (right ? -1 : 1) * Math.min(Math.abs(to[0] - at[0]) / 2, label.length * 8 + 10)
  return (
    <g>
      <path className="fine" d={`M${at.join(' ')}L${start} ${to[1]}H${to[0]}`} />
      <Point at={at} r={2} />
      <text x={to[0]} y={to[1] - 8} textAnchor={right ? 'end' : 'start'} className="halo">
        {label}
      </text>
    </g>
  )
}

type ScaleProps = { steps: number; major: number } & (
  | { kind: 'linear'; from: XY; length: number }
  | { kind: 'radial'; center: XY; radius: number; aspect?: number }
)
export function Scale(props: ScaleProps) {
  const { steps, major } = props
  return (
    <g>
      {Array.from({ length: steps + Number(props.kind === 'linear') }, (_, i) => {
        const fraction = i / steps
        const at = (length: number): XY =>
          props.kind === 'linear'
            ? [props.from[0] + fraction * props.length, props.from[1] + length]
            : polar(props.center, {
                angle: fraction * turn,
                radius: props.radius + length,
                aspect: props.aspect,
              })
        const large = i % major === 0
        return (
          <path
            key={i}
            className={large ? 'outline' : 'fine'}
            d={`M${at(0).join(' ')}L${at(large ? 15 : 5).join(' ')}`}
          />
        )
      })}
    </g>
  )
}

export function Detail({
  at,
  center,
  radius,
  children,
}: {
  at: XY
  center: XY
  radius: number
  children: ReactNode
}) {
  return (
    <g>
      <Point at={at} open r={10} />
      <Guide from={at} to={center} />
      <g transform={`translate(${center.join(' ')})`}>
        <circle r={radius + 9} className="fine dashed" />
        <circle r={radius} className="open" />
        {children}
      </g>
    </g>
  )
}
