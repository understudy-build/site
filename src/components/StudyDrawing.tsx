import * as Fig from '@understudy-build/figure/react'
import { describe, draw } from '@understudy-build/minimal-map-charts'
import { globe, latitude, radius as earth } from './daylight'

const paper = 'var(--fig-paper)'
const accent = 'var(--fig-accent)'

const radius = 60
const tilt = (40 * Fig.turn) / 360
const pole = radius * Math.cos(tilt)
const equator = radius * Math.sin(tilt)

function trace(start: number, duration = 0.9) {
  return {
    pathLength: 1,
    'stroke-dasharray': 1,
    'data-start': start,
    'data-duration': duration,
  }
}

// Each meridian touches the rim at opposite ends of a diameter and passes
// through the same two poles. Those constraints fix the other axis of its ellipse.
function Meridian({ angle, start }: { angle: number; start: number }) {
  const a = (angle * Fig.turn) / 360
  const minor = (pole * Math.cos(a)) / Math.sqrt(1 - ((pole * Math.sin(a)) / radius) ** 2)
  const arc = `A${radius} ${minor} 0 0 1`
  return (
    <g transform={`rotate(${angle})`}>
      <Fig.Path d={`M-${radius} 0${arc} ${radius} 0`} attrs={trace(start)} />
      <Fig.Path
        d={`M${radius} 0${arc} -${radius} 0`}
        opacity={0.28}
        attrs={trace(start + 0.65, 0.65)}
      />
    </g>
  )
}

function Construction() {
  const cap = equator * Math.sin(tilt)
  return (
    <>
      <g
        transform="translate(150 79) rotate(15)"
        strokeDasharray="1.5 3"
        strokeWidth={0.65}
        opacity={0.45}
      >
        {[0, 180].map((turn) => (
          <g key={turn} transform={`rotate(${turn})`}>
            {[-24, -12, 0, 12, 24].map((y, i) => {
              const x = Math.sqrt(radius ** 2 - y ** 2)
              return (
                <Fig.Path
                  key={i}
                  d={`M${x} ${y} C${98 + i * 29} ${y - 17 + i * 8} ${43 + i * 44} -112 ${-30 + i * 36} -140`}
                />
              )
            })}
          </g>
        ))}
      </g>
      <g transform="translate(150 79)" strokeWidth={0.8}>
        <g opacity={0.28}>
          <Fig.Path d="M-60 -60H60V60H-60Z" />
          <Fig.Path d="M-82 0H82M0 -82V82" />
        </g>
        <g transform="rotate(15)">
          <Fig.Path d="M-186 0H186M0 130V-130" opacity={0.55} />
        </g>
        <g data-sphere="">
          <Fig.Path
            d="M0 -60A60 60 0 1 1 0 60A60 60 0 1 1 0 -60"
            tone="accent"
            strokeWidth={1.3}
            attrs={trace(0, 0.94)}
          />
          <g transform="rotate(15)" stroke={accent} strokeWidth={1}>
            <Fig.Path
              d={`M0 -60a${equator} ${cap} 0 1 1 0 ${2 * cap}a${equator} ${cap} 0 1 1 0 ${-2 * cap}`}
              attrs={trace(0.64)}
            />
            <Fig.Path d={`M-60 0A60 ${equator} 0 0 0 60 0`} attrs={trace(0.99)} />
            <Fig.Path
              d={`M60 0A60 ${equator} 0 0 0 -60 0`}
              attrs={trace(0.99)}
              opacity={0.28}
            />
            <Meridian angle={-15} start={1.28} />
            <Meridian angle={63} start={1.63} />
            <Meridian angle={-69} start={1.98} />
            <g data-pole="">
              <Fig.Point
                at={[0, -pole]}
                radius={2.6}
                tone="accent"
                stroke={paper}
                strokeWidth={0.8}
              />
            </g>
          </g>
        </g>
      </g>
    </>
  )
}

const layer = 'M150 25L224 60L150 95L76 60Z'
function Pane({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <Fig.Path d={layer} fill={paper} />
      {children}
      <Fig.Point at={[76, 60]} radius={2} />
      <Fig.Point at={[224, 60]} radius={2} />
    </>
  )
}

function Provider({
  kind,
  children,
}: {
  kind: 'database' | 'memory'
  children: React.ReactNode
}) {
  return (
    <g
      data-provider={kind}
      opacity={kind === 'database' ? 1 : 0}
      style={{ transformOrigin: '150px 60px' }}
    >
      <Pane>
        <Fig.Path d={layer} fill="var(--accent-soft)" stroke={accent} strokeWidth={2} />
        {children}
      </Pane>
    </g>
  )
}

function Layers() {
  return (
    <>
      {[76, 150, 224].map((x) => (
        <Fig.Guide key={x} from={[x, 8]} to={[x, 150]} dashed />
      ))}
      <Fig.Scale
        kind="linear"
        from={[0, 0]}
        length={76}
        steps={16}
        major={4}
        majorLength={7}
        minorLength={3}
        tone="muted"
        attrs={{ transform: 'translate(252 41) rotate(90)' }}
      />
      <g transform="translate(0 38)">
        <Pane />
      </g>
      <g transform="translate(0 19)">
        <Provider kind="database">
          <g stroke={accent} strokeWidth={1.2}>
            <path d="M137 52V67C137 76 163 76 163 67V52M137 59C137 68 163 68 163 59" />
            <ellipse cx="150" cy="52" rx="13" ry="6" fill={paper} />
          </g>
        </Provider>
        <Provider kind="memory">
          <pattern
            id="memory-hatch"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <path d="M0 0V5" stroke={accent} strokeWidth={1.8} opacity={0.65} />
          </pattern>
          <Fig.Path d={layer} fill="url(#memory-hatch)" stroke="none" />
          <g stroke={accent} strokeWidth={1.2} transform="translate(150 60)">
            {[-7, 0, 7].map((i) => (
              <path key={i} d={`M${i} -14v28 M-14 ${i}h28`} />
            ))}
            <rect x="-10" y="-10" width="20" height="20" rx="2" fill={paper} />
            <rect x="-5" y="-5" width="10" height="10" fill={accent} />
          </g>
        </Provider>
      </g>
      <Pane>
        <Fig.Path
          d="M150 34L205 60L150 86L95 60Z"
          tone="muted"
          attrs={{ 'stroke-dasharray': '2 4' }}
        />
        <ellipse cx="150" cy="60" rx="26" ry="12.3" />
        <ellipse cx="150" cy="60" rx="13" ry="6.15" stroke="none" fill={accent} />
      </Pane>
    </>
  )
}

function Machine() {
  return (
    <>
      <Fig.Path
        d="M75 79H225M75 79L150 29L225 79L150 129Z"
        stroke="var(--line-strong)"
        attrs={{ 'stroke-dasharray': '3 4' }}
      />
      <Fig.Path d="M75 79L150 29L225 79" strokeWidth={1.6} />
      <Fig.Arrow from={[105, 59]} to={[121, 48.33]} />
      <Fig.Arrow from={[180, 49]} to={[196, 59.67]} />
      <Fig.Arrow from={[195, 99]} to={[179, 109.67]} tone="muted" />
      <Fig.Arrow from={[120, 109]} to={[104, 98.33]} tone="muted" />
      {(
        [
          [75, 79],
          [150, 29],
          [225, 79],
          [150, 129],
        ] as const
      ).map((at) => (
        <g key={at[0] + '-' + at[1]}>
          <Fig.Point at={at} radius={16} open />
          <Fig.Point at={at} radius={4} />
        </g>
      ))}
      <Fig.Point at={[225, 79]} radius={11} open fill="none" />
      <g data-route="" style={{ offsetPath: 'path("M75 79L150 29L225 79L150 129Z")' }}>
        <Fig.Point
          at={[0, 0]}
          radius={22}
          open
          fill="none"
          tone="accent"
          strokeWidth={1.5}
        />
        <Fig.Point at={[0, 0]} radius={10} tone="accent" />
      </g>
    </>
  )
}

const world = await draw({ sheet: 'world' })
if (!world.ok) throw new Error(world.issues.map(describe).join('\n'))
const outline = world.scene.land + world.scene.shapes.map((shape) => shape.path).join('')
const initial = globe(outline)(0)

// At the equinox the sun is on the equator. Project its direction from
// 64° east of the centre of the globe onto the tilted drawing.
const view = (latitude * Fig.turn) / 360
const east = (64 * Fig.turn) / 360
const north = earth * Math.cos(view)
const shadow = north * Math.cos(east)
const angle = Math.atan2(Math.sin(view) * Math.cos(east), Math.sin(east))
const sunlight = `rotate(${(angle * 360) / Fig.turn})`

function Daylight() {
  return (
    <g transform="translate(143 79) rotate(-20)" data-daylight={outline}>
      <defs>
        <radialGradient id="earth-ocean" cx="70%" cy="35%" r="70%">
          <stop stopColor={accent} stopOpacity={0.19} />
          <stop offset="1" stopColor={accent} stopOpacity={0.03} />
        </radialGradient>
        <radialGradient
          id="earth-land"
          gradientUnits="userSpaceOnUse"
          cx="34"
          cy="5"
          r="81"
        >
          <stop stopColor={accent} />
          <stop offset="0.76" stopColor={accent} stopOpacity={0.62} />
          <stop offset="1" stopColor={accent} stopOpacity={0.15} />
        </radialGradient>
        <radialGradient id="earth-rim">
          <stop offset="0.8" stopColor={accent} stopOpacity="0" />
          <stop offset="1" stopColor={accent} stopOpacity="0.23" />
        </radialGradient>
        <clipPath id="earth-day">
          <path
            transform={sunlight}
            d={`M0 -${earth}A${earth} ${earth} 0 0 1 0 ${earth}A${shadow} ${earth} 0 0 1 0 -${earth}Z`}
          />
        </clipPath>
        <path id="earth-countries" d={initial.land} />
      </defs>
      <g transform={sunlight}>
        <g transform="translate(116 0)" stroke={accent} strokeWidth={1.2}>
          <circle r={5} fill={accent} />
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 -8V-12" transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <path
          data-rays=""
          d="M108 -20H66 M100 -10H69 M100 0H69 M100 10H69 M108 20H66"
          stroke={accent}
          strokeDasharray="4 4"
          strokeWidth={0.85}
          opacity={0.72}
        />
      </g>
      <path
        d="M0 -87V87"
        stroke="var(--fig-muted)"
        strokeDasharray="2 3"
        strokeWidth={0.7}
      />
      <circle r={earth} fill={paper} stroke="none" />
      <use
        href="#earth-countries"
        fill="var(--fig-ink)"
        fillOpacity={0.2}
        stroke={paper}
        strokeWidth={0.52}
      />
      <g clipPath="url(#earth-day)">
        <circle r={earth} fill="url(#earth-ocean)" stroke="none" />
        <use
          href="#earth-countries"
          fill="url(#earth-land)"
          stroke={paper}
          strokeWidth={0.48}
        />
      </g>
      <g stroke="var(--fig-ink)" opacity={0.24} strokeWidth={0.5}>
        <path data-grid="" d={initial.grid} />
      </g>
      <path
        transform={sunlight}
        d={`M0 -${earth}A${shadow} ${earth} 0 0 0 0 ${earth}`}
        stroke={accent}
        strokeWidth={0.8}
        strokeDasharray="2 2"
      />
      <circle r={earth} fill="url(#earth-rim)" stroke={accent} strokeWidth={0.8} />
      <Fig.Point
        at={[0, -north]}
        tone="accent"
        radius={2.2}
        stroke={paper}
        strokeWidth={0.75}
      />
    </g>
  )
}

const drawings = new Map(
  Object.entries({
    figure: <Construction />,
    fx: <Layers />,
    'mini-fsm': <Machine />,
    'minimal-map-charts': <Daylight />,
  }),
)

export function StudyDrawing({ id }: { id: string }) {
  const drawing = drawings.get(id)
  if (!drawing) return null
  return (
    <div aria-hidden="true" className="study-drawing border-line border-b">
      <Fig.Figure
        viewBox={[0, 0, 300, 158]}
        label={id}
        attrs={{ style: 'background:transparent' }}
      >
        {(id === 'fx' || id === 'mini-fsm') && (
          <Fig.Guide from={[0, 79]} to={[300, 79]} dashed />
        )}
        {drawing}
      </Fig.Figure>
    </div>
  )
}
