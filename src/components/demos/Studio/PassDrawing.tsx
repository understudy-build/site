import { projection, type Point } from '@understudy-build/figure'
import * as Fig from '@understudy-build/figure/react'
import { animate, motion, useReducedMotion } from 'motion/react'
import { memo, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useHydrated } from '~/hooks/useHydrated'
import { generateVogelSpiral } from './optics'

const ink = '#f4f0e9'
const gold = '#efcf97'
const accent = 'var(--accent)'
const theme = {
  ink,
  accent,
  muted: '#a5a29b',
  paper: 'transparent',
  fontSize: 14,
  weight: 1,
}
const steps = (count: number) => Array.from({ length: count }, (_, i) => i)

export function Stage({
  gesture,
  description,
  value,
  onChange,
  children,
}: {
  gesture: 'rotate' | 'radius'
  description: string
  value: number
  onChange: (value: number) => void
  children: ReactNode
}) {
  const start = useRef({ x: 0, value: 0 })
  const hydrated = useHydrated()
  const max = gesture === 'rotate' ? 360 : 180
  const name = gesture === 'rotate' ? 'Drag to rotate' : 'Drag to change radius'
  function update(next: number) {
    const n = Math.round(next)
    onChange(
      gesture === 'rotate' && (n < 0 || n > max)
        ? ((n % max) + max) % max
        : Math.min(max, Math.max(0, n)),
    )
  }
  return (
    <div
      className="relative min-w-0 touch-pan-y self-center overflow-hidden outline-offset-[-3px] select-none focus-visible:outline-2 focus-visible:outline-[#efcf97] [&[role=slider]]:cursor-ew-resize"
      {...(hydrated && {
        role: 'slider',
        tabIndex: 0,
        'aria-label': name,
        'aria-valuemin': 0,
        'aria-valuemax': max,
        'aria-valuenow': value,
        'aria-valuetext': description,
      })}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        start.current = { x: event.clientX, value }
      }}
      onPointerMove={(event) => {
        const el = event.currentTarget
        if (!el.hasPointerCapture(event.pointerId)) return
        update(
          start.current.value +
            ((event.clientX - start.current.x) * max) / el.clientWidth,
        )
      }}
      onKeyDown={(event) => {
        const keys: Record<string, number> = {
          ArrowLeft: value - 1,
          ArrowRight: value + 1,
          ArrowUp: value + 1,
          ArrowDown: value - 1,
          Home: 0,
          End: max,
        }
        if (!Object.hasOwn(keys, event.key)) return
        event.preventDefault()
        update(keys[event.key])
      }}
    >
      <Fig.Figure
        viewBox={[0, 0, 460, 312]}
        label={
          hydrated
            ? description
            : 'Red, green, blue and alpha channels separated to show the signed blur stored in alpha.'
        }
        theme={theme}
      >
        {children}
      </Fig.Figure>
      {hydrated && (
        <p className="mb-3 text-center text-[11px] text-[#c2bfbb]">↔ {name}</p>
      )}
    </div>
  )
}

const center: Point = [201, 231]
const halfWidth = 142
const halfHeight = (halfWidth * 9) / 16
const edges = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
]
// Round projected axes before generating paths so SSR and browser values agree.
const precision = (value: number) => Number(value.toFixed(5))

// Parallel projection keeps image sizes comparable as the reader rotates the stack.
function turntable(degrees: number) {
  const angle = (degrees * Math.PI) / 180
  const x: Point = [precision(Math.cos(angle)), precision(Math.sin(angle) * 0.41)]
  const y: Point = [precision(-Math.sin(angle)), precision(Math.cos(angle) * 0.41)]
  const project = projection({ origin: center, x, y, z: [0, -1] })
  // Intersect a horizontal ray with the frame. Picking the rightmost corner
  // would make leaders jump to the opposite edge every quarter turn.
  const extent = Math.min(halfWidth / Math.abs(x[0]), halfHeight / Math.abs(y[0]))
  return {
    project,
    anchor: (height: number, scale: number): Point => [
      center[0] + extent * scale,
      center[1] - height,
    ],
    matrix: `matrix(${[...x, ...y, ...center].join(' ')})`,
    corners: (height: number, scale: number) =>
      edges.map(([u, v]) =>
        project([u * halfWidth * scale, v * halfHeight * scale, height]),
      ),
  }
}

const Ground = memo(function Ground() {
  const hydrated = useHydrated()
  const pattern = useId()
  return (
    <>
      <defs>
        <pattern id={pattern} patternUnits="userSpaceOnUse" width={24} height={24}>
          <path d="M24 0H0V24" stroke={ink} strokeWidth={0.9} opacity={0.12} />
        </pattern>
      </defs>
      <g transform="translate(201 231) scale(1 .41)">
        <g transform="rotate(-32)">
          <rect
            x={-460}
            y={-460}
            height={920}
            width={920}
            stroke="none"
            fill={`url(#${pattern})`}
          />
        </g>
        <circle r={185} stroke={gold} opacity={0.5} strokeDasharray="2 5" />
        {/* Browser and server trig differ beyond the last decimal of radial ticks. */}
        {hydrated && (
          <Fig.Scale
            kind="radial"
            center={[0, 0]}
            radius={188}
            steps={120}
            major={10}
            stroke={gold}
            opacity={0.55}
          />
        )}
      </g>
      <Fig.Guide from={[201, 9]} to={[201, 305]} dashed />
    </>
  )
})

// A resolution chart gives the eye a common reference across the color and mip planes.
const TestChart = memo(function TestChart() {
  return (
    <g stroke="currentColor">
      <g opacity={0.25} strokeWidth={0.7}>
        {steps(15).map((i) => (
          <path key={i} d={`M${((i - 7) * halfWidth) / 8} -80v160`} />
        ))}
        {steps(8).map((i) => (
          <path key={i} d={`M-142 ${((i - 3.5) * halfHeight * 2) / 9}h284`} />
        ))}
      </g>
      <circle r={67} strokeWidth={1.5} />
      <circle r={56} strokeDasharray="2 4" />
      <path d="M-142 0h284M0 -80v160" strokeWidth={1} />
      <g fill="currentColor" stroke="none" opacity={0.8}>
        {steps(30).map((i) => (
          <path key={i} transform={`rotate(${i * 12})`} d="M0 0L-2.6 -51H2.6Z" />
        ))}
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            {steps(9).map((i) => (
              <rect key={i} x={80 + i * 5} y={-26} width={1 + i / 3} height={52} />
            ))}
          </g>
        ))}
      </g>
    </g>
  )
})

const channels = [
  { name: 'R', color: '#ed9587' },
  { name: 'G', color: '#9dd0a6' },
  { name: 'B', color: '#9ab9ef' },
  { name: 'A', color: accent },
]

export function Textures({
  angle,
  layers,
}: {
  angle: number
  layers: { kind: 'scene'; row: number } | { kind: 'mip'; level: number; spread: number }
}) {
  const table = turntable(angle)
  const chart = useId()
  const depth = useId()
  const reduced = useReducedMotion()
  const [unfold, setUnfold] = useState(0)
  useEffect(() => {
    if (reduced || layers.kind === 'scene') return
    const reveal = animate(0, 1, {
      duration: 0.56,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: setUnfold,
    })
    return () => reveal.stop()
  }, [layers.kind, reduced])
  const planes =
    layers.kind === 'scene'
      ? channels.map(({ name, color }, i) => ({
          name,
          color,
          height: i * 50,
          scale: 1,
          active: i === 3,
        }))
      : [0, 76, 122, 158, 186, 208].map((height, i) => ({
          name: 'L' + i,
          color: i === layers.level ? accent : ink,
          height: (height * layers.spread * (reduced ? 1 : unfold)) / 100,
          scale: 1 / 2 ** i,
          active: i === layers.level,
        }))
  const corners = planes.map((p) => table.corners(p.height, p.scale))
  return (
    <>
      <defs>
        <g id={chart}>
          <TestChart />
        </g>
        <linearGradient id={depth} x2="0" y2="1">
          <stop stopColor={gold} stopOpacity={0.6} />
          <stop offset={0.5} stopColor="#171719" />
          <stop offset={1} stopColor={accent} stopOpacity={0.65} />
        </linearGradient>
      </defs>
      <Ground />
      {edges.map((_, k) => (
        <path
          key={k}
          d={'M' + corners.map((p) => p[k]).join('L')}
          stroke={gold}
          strokeDasharray="2 4"
          opacity={0.65}
        />
      ))}
      {planes.map(({ height, scale, color, active, name }, i) => {
        const vertices = corners[i]
        const at = table.anchor(height, scale)
        const y = 243 - (i * 209) / (planes.length - 1)
        return (
          <g key={name}>
            <g
              transform={`translate(0 ${-height}) ${table.matrix} scale(${scale})`}
              color={color}
            >
              <rect
                x={-halfWidth}
                y={-halfHeight}
                width={2 * halfWidth}
                height={2 * halfHeight}
                fill="#1c1c20"
                fillOpacity={0.91}
                stroke="none"
              />
              {name === 'A' && layers.kind === 'scene' ? (
                <>
                  <rect
                    x={-halfWidth}
                    y={-halfHeight}
                    width={2 * halfWidth}
                    height={2 * halfHeight}
                    fill={`url(#${depth})`}
                    stroke="none"
                  />
                  <path
                    d="M-142 0H142"
                    stroke={ink}
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                  <path
                    d={`M-142 ${(layers.row / 50 - 1) * halfHeight}h284`}
                    stroke={ink}
                    strokeWidth={4}
                  />
                </>
              ) : (
                <use href={`#${chart}`} opacity={active ? 0.95 : 0.65} />
              )}
            </g>
            <polygon
              points={vertices.join(' ')}
              stroke={color}
              fill={color}
              fillOpacity={active ? 0.12 : 0.025}
              strokeWidth={active ? 1.8 : 1}
            />
            <path
              d={`M${at.join(' ')}h${24 * scale}L393 ${y}H407`}
              stroke={color}
              opacity={active ? 1 : 0.6}
            />
            <Fig.Point at={at} radius={active ? 3 : 1.75} fill={color} stroke={color} />
            <Fig.Text
              at={[427, y]}
              fill={color === accent ? 'var(--accent-on-dark)' : color}
              attrs={{ 'font-size': 18 }}
            >
              {name}
            </Fig.Text>
          </g>
        )
      })}
    </>
  )
}

export function Bokeh({ radius }: { radius: number }) {
  const reduced = useReducedMotion()
  const taps = generateVogelSpiral(radius, 7)
  const last = taps.at(-1)
  const previous = taps.at(-2)
  const r = radius * 7
  return (
    <g transform="translate(230 156)">
      {[-28, 13, 44].map((angle) => (
        <ellipse
          key={angle}
          rx={274}
          ry={92}
          transform={`rotate(${angle})`}
          stroke={gold}
          opacity={0.27}
          strokeDasharray="2 5"
        />
      ))}
      <rect x={-126} y={-126} width={252} height={252} stroke={ink} opacity={0.22} />
      <path
        d="M-230 0h460M0 -156v312"
        stroke={ink}
        opacity={0.32}
        strokeDasharray="2 3"
      />
      <Fig.Scale
        kind="radial"
        center={[0, 0]}
        radius={132}
        steps={144}
        major={12}
        majorLength={11}
        minorLength={4}
        stroke={ink}
        opacity={0.65}
      />
      {[0.7, 4.5, 14, 18].map((limit) => (
        <circle
          key={limit}
          r={limit * 7}
          stroke={gold}
          opacity={0.44}
          strokeDasharray="3 4"
        />
      ))}
      <circle r={r} fill={accent} fillOpacity={0.07} stroke={accent} strokeWidth={1.35} />
      {last && previous && (
        <>
          <path
            d={`M${previous.dx} ${previous.dy}L0 0L${last.dx} ${last.dy}`}
            stroke={gold}
          />
          <circle cx={last.dx} cy={last.dy} r={9} stroke={gold} />
          {taps.map((tap) => (
            <motion.circle
              key={tap.index}
              cx={tap.dx}
              cy={tap.dy}
              r={3.5}
              fill={tap === last ? gold : ink}
              stroke="none"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: tap.index * 0.017, duration: 0.16 }}
            />
          ))}
        </>
      )}
      <Fig.Point at={[0, 0]} tone="accent" radius={3} />
      <Fig.Text at={[-180, -125]} tone="muted">
        TAPS
      </Fig.Text>
      <Fig.Text at={[-180, -99]} attrs={{ 'font-size': 24 }}>
        {taps.length}
      </Fig.Text>
      <Fig.Text at={[175, 97]} tone="muted">
        STEP
      </Fig.Text>
      <Fig.Text at={[175, 122]} fill={gold} attrs={{ 'font-size': 17 }}>
        137.51°
      </Fig.Text>
    </g>
  )
}

export function Packed({ angle }: { angle: number }) {
  const table = turntable(angle)
  const uv = table.corners(0, 1),
    luma = table.corners(145, 1)
  return (
    <>
      <Ground />
      {edges.map((_, i) => (
        <Fig.Guide key={i} from={uv[i]} to={luma[i]} dashed />
      ))}
      {[
        { name: 'UV', unit: 2, height: 0, color: accent },
        { name: 'Y', unit: 1, height: 145, color: ink },
      ].map(({ name, unit, height, color }) => {
        const at = table.anchor(height, 1)
        return (
          <g key={name}>
            <g transform={`translate(0 ${-height}) ${table.matrix}`}>
              {steps(8 / unit).map((row) =>
                steps(14 / unit).map((column) => {
                  const x = column * unit,
                    y = row * unit
                  const selected = x >= 6 && x < 8 && y >= 4 && y < 6
                  return (
                    <rect
                      key={column}
                      x={(x - 7) * 20}
                      y={(y - 4) * 20}
                      width={20 * unit - 1}
                      height={20 * unit - 1}
                      stroke={selected ? '#211e19' : color}
                      strokeOpacity={selected ? 1 : 0.4}
                      fill={selected ? gold : color}
                      fillOpacity={selected ? 0.85 : 0.06 + ((x + 3 * y) % 7) * 0.07}
                    />
                  )
                }),
              )}
            </g>
            <Fig.Path d={`M${at.join(' ')}H404`} stroke={color} />
            <Fig.Text
              at={[425, at[1]]}
              fill={color === accent ? 'var(--accent-on-dark)' : color}
              attrs={{ 'font-size': 18 }}
            >
              {name}
            </Fig.Text>
          </g>
        )
      })}
      {edges.map(([u, v], i) => (
        <Fig.Guide
          key={i}
          from={table.project([u * 20, (v + 1) * 20, 0])}
          to={table.project([u * 20, (v + 1) * 20, 145])}
          stroke={gold}
          opacity={0.9}
          dashed
        />
      ))}
    </>
  )
}
