import { useId, useState } from 'react'
import {
  generateVogelSpiral,
  computeSignedCoc,
} from '../../src/components/demos/Studio/optics'
import {
  Dimension,
  Drawing,
  Guide,
  Leader,
  Path,
  Plate,
  Point,
  Scale,
  polar,
  project,
  type XY,
} from '../drawing/Drawing'

const levels = Array.from({ length: 6 }, (_, i) => ({
  width: 1920 >> i,
  height: 1080 >> i,
}))
const origin: XY = [310, 222]
function corners(i: number, spread: number) {
  const { width, height } = levels[i]
  const z = [0, 70, 120, 157, 185, 208][i] * spread
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([u, v]) =>
    project([(126 * u * width) / 1920, (71 * v * height) / 1080, z], origin),
  )
}

function Texture({
  level,
  spread,
  selected,
}: {
  level: number
  spread: number
  selected: boolean
}) {
  const [a, b, c, d] = corners(level, spread)
  const { width, height } = levels[level]
  const mark = selected
    ? { weight: 1.8, line: '', radius: 3, label: '' }
    : { weight: 0.8, line: 'fine', radius: 1.75, label: 'tiny' }
  const matrix = [
    (b[0] - a[0]) / 192,
    (b[1] - a[1]) / 192,
    (d[0] - a[0]) / 108,
    (d[1] - a[1]) / 108,
    ...a,
  ]
  const spacing = 6 * 2 ** level
  const y = [259, 193, 142, 99, 59, 19][level]
  return (
    <g>
      <polygon
        points={[a, b, c, d].join(' ')}
        className="open"
        strokeWidth={mark.weight}
        fillOpacity={0.92}
      />
      <g transform={`matrix(${matrix.join(' ')})`}>
        {selected && <rect width={192} height={108} className="dot" opacity={0.09} />}
        {Array.from({ length: 192 / spacing - 1 }, (_, i) => (
          <Guide key={i} from={[(i + 1) * spacing, 0]} to={[(i + 1) * spacing, 108]} />
        ))}
        {Array.from({ length: Math.ceil(108 / spacing) - 1 }, (_, i) => (
          <Guide key={i} from={[0, (i + 1) * spacing]} to={[192, (i + 1) * spacing]} />
        ))}
        <Path d="M0 0L192 108M0 108L192 0" role="guide" />
      </g>
      <path className={mark.line} d={`M${c.join(' ')}L530 ${y}H553`} />
      <Point at={c} r={mark.radius} />
      <g>
        <text x={563} y={y + 4} className={mark.label} textAnchor="start">
          L{level}
        </text>
        <text x={696} y={y + 4} className={mark.label} textAnchor="end">
          {width}×{height}
        </text>
      </g>
    </g>
  )
}

export function Mipmaps() {
  const [level, setLevel] = useState(1)
  const [spread, setSpread] = useState(1)
  const { width, height } = levels[level]
  const size = (width * height).toLocaleString('en-US')
  return (
    <Plate
      title="One frame, five mip levels"
      caption={`Level ${level} holds ${size} pixels. Each step halves both dimensions and rounds down.`}
      controls={
        <>
          {levels.map((_, i) => (
            <button
              key={i}
              aria-pressed={i === level}
              aria-label={'Level ' + i}
              onClick={() => setLevel(i)}
            >
              {i}
            </button>
          ))}
          <label>
            Explode
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={spread}
              onChange={(e) => setSpread(e.target.valueAsNumber)}
            />
          </label>
        </>
      }
    >
      <Drawing
        height={316}
        description={`Six planes from 1920 × 1080 to 60 × 33. Level ${level} is ${width} × ${height}.`}
      >
        <Guide from={[310, 0]} to={[310, 314]} dashed />
        <Guide from={[0, 312]} to={[720, 103]} dashed />
        <Guide from={[0, 86]} to={[514, 312]} dashed />
        {[0, 1, 2, 3].map((k) => (
          <Path
            key={k}
            d={'M' + levels.map((_, i) => corners(i, spread)[k]).join('L')}
            role="hidden"
          />
        ))}
        {levels.map((_, i) => (
          <Texture key={i} level={i} selected={level === i} spread={spread} />
        ))}
        <Dimension from={[113, 222]} to={[113, 14]} offset={-24} label="1 dispatch" />
        <text x={22} y={265} className="tiny" textAnchor="start">
          LEVEL {level}
        </text>
        <text x={22} y={292} textAnchor="start">
          {size} px
        </text>
      </Drawing>
    </Plate>
  )
}

const center: XY = [360, 145]
export function Vogel() {
  const [radius, setRadius] = useState(15)
  const samples = generateVogelSpiral(radius, 7).map(({ dx, dy }): XY => [
    360 + dx,
    145 + dy,
  ])
  const last = samples.at(-1),
    previous = samples.at(-2)
  const caption = last
    ? `The shader takes ${samples.length} samples. Each turn advances by the golden angle.`
    : 'At 0.70 px or less the shader keeps the original pixel and skips sampling.'
  return (
    <Plate
      title="Sampling a blur disc"
      caption={caption}
      controls={
        <label>
          Radius
          <input
            type="range"
            min={0}
            max={18}
            step={0.1}
            value={radius}
            onChange={(e) => setRadius(e.target.valueAsNumber)}
          />
        </label>
      }
    >
      <Drawing description={caption}>
        {[244, 329, 452].map((r, i) => (
          <ellipse
            key={r}
            cx={360}
            cy={145}
            rx={r}
            ry={[78, 113, 179][i]}
            transform={`rotate(${[-16, 10, -24][i]} 360 145)`}
            className="guide dashed"
          />
        ))}
        <rect x={234} y={19} width={252} height={252} className="guide" />
        <circle cx={360} cy={145} r={126} className="fine" />
        <Scale kind="radial" center={center} radius={129} steps={120} major={10} />
        {[0.7, 4.5, 14].map((r) => (
          <circle key={r} cx={360} cy={145} r={r * 7} className="guide dashed" />
        ))}
        <circle cx={360} cy={145} r={Math.max(radius * 7, 8)} />
        <Point at={center} open r={2} />
        {last && previous && (
          <>
            <Path
              d={`M${previous.join(' ')}L${center.join(' ')}L${last.join(' ')}`}
              role="guide"
            />
            <Leader at={last} to={[688, 66]} label={'SAMPLE ' + samples.length} />
            <Point at={last} open r={8} />
            {samples.map((p, i) => (
              <Point key={i} at={p} r={2.8} />
            ))}
            <text x={688} y={202} className="tiny" textAnchor="end">
              ANGLE STEP
            </text>
            <text x={688} y={231} className="read halo" textAnchor="end">
              137.51°
            </text>
          </>
        )}
        <Leader
          at={polar(center, { angle: -2.65, radius: Math.max(radius * 7, 8) })}
          to={[32, 79]}
          label="RADIUS"
        />
        <text x={32} y={110} className="read halo" textAnchor="start">
          {radius.toFixed(1)} px
        </text>
        <text x={32} y={203} className="tiny" textAnchor="start">
          SAMPLES
        </text>
        <text x={32} y={233} className="read halo" textAnchor="start">
          {samples.length}
        </text>
      </Drawing>
    </Plate>
  )
}

const lens: XY = [205, 66]
export function Camera() {
  const [focus, setFocus] = useState(0.38)
  const [aperture, setAperture] = useState(2.8)
  const id = useId().replace(/\W/g, '')
  const x = 143 + 290 * focus,
    y = 182 - 70 * focus
  const at = (position: number) =>
    Math.abs(computeSignedCoc(position, { focusNorm: focus, fNumber: aperture }))
  return (
    <Plate
      title="Camera and focal plane"
      controls={
        <>
          <label>
            Focus
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={focus}
              onChange={(e) => setFocus(e.target.valueAsNumber)}
            />
          </label>
          <label>
            f/{aperture.toFixed(1)}
            <input
              aria-label="Aperture"
              type="range"
              min={1.4}
              max={8}
              step={0.1}
              value={aperture}
              onChange={(e) => setAperture(e.target.valueAsNumber)}
            />
          </label>
        </>
      }
      caption={`The sharp strip crosses the display at ${Math.round(focus * 100)}%. Blur radius runs from ${at(0).toFixed(1)} px at the near edge to ${at(1).toFixed(1)} px at the far edge.`}
    >
      <Drawing
        height={354}
        description="A camera points at a tilted display. Adjust the focus and aperture to inspect the blur at either end."
      >
        {(
          [
            [143, 182],
            [433, 112],
            [547, 202],
            [257, 272],
          ] as const
        ).map((p) => (
          <Guide key={p[0]} from={lens} to={p} dashed />
        ))}
        <g transform="translate(205 66) rotate(-35)">
          <path className="open" d="M-19 -41H19V-24H14V-13L23 0H-23L-14 -13V-24H-19Z" />
          {[-41, -24, -13, 0].map((cy, i) => (
            <ellipse key={cy} cy={cy} rx={[19, 19, 14, 23][i]} ry={7} className="open" />
          ))}
          <ellipse rx={16} ry={5} />
          <ellipse rx={17 / aperture} ry={5 / aperture} className="dot" />
        </g>
        <path d="M143 182L433 112L547 202L257 272Z" className="open" />
        <g transform="matrix(1 -.241 .78 .616 143 182)">
          <rect x={7} y={7} width={276} height={132} rx={5} className="fine" />
          <Path d="M7 25H283M49 25V139M16 39H39M16 46H31M16 53H37" role="guide" />
          <text x={145} y={95} className="read">
            320 fps
          </text>
        </g>
        <g transform={`translate(${x} ${y})`}>
          <path
            d="M-56 30L56 -30L170 60L58 120Z"
            className="dashed"
            fill="var(--pen)"
            fillOpacity={0.06}
          />
          <path d="M0 0L114 90" strokeWidth={aperture * 3} opacity={0.12} />
          <path d="M0 0L114 90" strokeWidth={2} />
        </g>
        <Leader at={[182, 44]} to={[38, 70]} label="Lens" />
        <Leader at={[190, 219]} to={[38, 245]} label="Display" />
        <Leader at={[x, y]} to={[668, 48]} label="In focus" />
        <g transform="translate(257 280) rotate(-13.57)">
          <Scale kind="linear" from={[0, 0]} steps={60} major={5} length={298} />
          <path
            className="dot"
            transform={`translate(${focus * 298} 16)`}
            d="M0 0l-5 8h10Z"
          />
        </g>
        <defs>
          <filter id={'blur' + id}>
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <Guide from={[143, 320]} to={[577, 320]} />
        {Array.from({ length: 32 }, (_, i) => {
          const offset = i / 31
          return (
            <circle
              key={i}
              cx={143 + 434 * offset}
              cy={320}
              r={3 + Math.min(at(offset), 12) * 0.6}
              opacity={1 / (1 + at(offset) * 0.12)}
              className="dot"
              filter={at(offset) > 2 ? 'url(#blur' + id + ')' : undefined}
            />
          )
        })}
        <text x={105} y={325} className="tiny">
          NEAR
        </text>
        <text x={615} y={325} className="tiny">
          FAR
        </text>
      </Drawing>
    </Plate>
  )
}
