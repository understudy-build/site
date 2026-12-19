import * as Fig from '@understudy-build/figure/react'
import * as space from '@understudy-build/figure/space'
import { sharpRows, type Lens } from './optics'

const gold = '#f5d399'
const violet = 'var(--accent-on-dark)'
const view = space.camera({
  origin: [161, 156],
  target: [0, -19, 52],
  azimuth: -0.69,
  elevation: 0.34,
  zoom: 1.21,
})

// Row zero is at the far edge. The virtual lens looks along the positive Y axis.
function row(t: number, x: number): space.Point3 {
  return [x, 38 * (1 - t), 6 + 110 * (1 - t)]
}
function strip(top: number, bottom: number) {
  return [row(top, -76), row(top, 76), row(bottom, 76), row(bottom, -76)]
}
function polygon(points: space.Point3[]) {
  return points
    .map((p) =>
      view
        .project(p)
        .map((n) => n.toFixed(2))
        .join(','),
    )
    .join(' ')
}

const screen = space.sheet(strip(0, 1))
const base = space.place(space.box([162, 104, 5]), { at: [0, -51, 0] })
const keys: space.Point3[][] = Array.from({ length: 6 }, (_, i) => [
  [-69, -10 - i * 9, 5],
  [69, -10 - i * 9, 5],
])
for (let x = -69; x <= 69; x += 11.5)
  keys.push([
    [x, -10, 5],
    [x, -55, 5],
  ])
keys.push([
  [-25, -64, 5],
  [25, -64, 5],
  [25, -94, 5],
  [-25, -94, 5],
  [-25, -64, 5],
])
const bezel = strip(-0.035, 1.015)
const laptop = space.view(view, [
  { solid: base, shade: true, pitch: 2 },
  { solid: screen },
  { wires: [...keys, [...bezel, bezel[0]]], attrs: { opacity: 0.65 } },
]).mark

// Tangents to the opening form the blades of a nine-sided iris.
function Iris({ fNumber }: { fNumber: number }) {
  const radius = 30 / fNumber
  const blade = Math.PI / 9
  const start = radius * Math.tan(blade)
  const end = Math.sqrt(30 ** 2 - radius ** 2)
  return (
    <g transform="translate(49 51)" stroke={violet} fill="none">
      <circle r={36} strokeOpacity={0.45} />
      <circle r={30} fill="var(--accent)" fillOpacity={0.19} />
      <circle r={radius} fill="#121214" stroke="none" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 40 + fNumber * 4})`}
          d={`M${radius} ${-start}V${end}`}
        />
      ))}
      <Fig.Text at={[0, 55]} attrs={{ 'text-anchor': 'middle', fill: violet }}>
        f/{fNumber.toFixed(1)}
      </Fig.Text>
    </g>
  )
}

export function FocusPlane({
  focusNorm,
  probeNorm,
  fNumber,
}: Lens & { probeNorm: number }) {
  const [top, bottom] = sharpRows({ focusNorm, fNumber })
  // Report only whole percent steps the reader can land on, including both boundaries.
  const range = `${Math.ceil(+(top * 100).toFixed(10))}–${Math.floor(+(bottom * 100).toFixed(10))}%`
  const depth = row(focusNorm, 0)[1]
  const plane: space.Point3[] = [
    [-97, depth, 0],
    [97, depth, 0],
    [97, depth, 138],
    [-97, depth, 138],
  ]
  const section = space.view(view, [
    { solid: screen, edges: false },
    { wires: [[...plane, plane[0]]], dashed: true, attrs: { stroke: gold } },
    { wires: space.seam(screen, space.sheet(plane)), attrs: { stroke: gold } },
  ])
  const probe = view.project(row(probeNorm, 0))
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[11px] text-[var(--fg-muted)]">
        Where focus meets the screen
      </span>
      <div className="border border-[var(--line)] bg-[#121214] [&_svg]:block [&_svg]:w-full">
        <Fig.Figure
          viewBox={[0, 0, 320, 300]}
          theme={{ paper: 'transparent', ink: '#c8c6ce', weight: 1.35, fontSize: 13 }}
          label={`At f/${fNumber.toFixed(1)}, the gold focus plane crosses the screen at ${Math.round(focusNorm * 100)}%. Rows ${range} skip blur. The purple probe is at ${Math.round(probeNorm * 100)}%.`}
        >
          <Iris fNumber={fNumber} />
          <polygon points={polygon(strip(0, 1))} fill="#24232c" stroke="none" />
          <Fig.Mark of={laptop} />
          <polygon
            points={polygon(plane)}
            fill={gold}
            fillOpacity={0.055}
            stroke="none"
          />
          <polygon
            points={polygon(strip(top, bottom))}
            fill={gold}
            fillOpacity={0.3}
            stroke="none"
          />
          <Fig.Mark of={section.mark} />
          <Fig.Guide
            from={view.project(row(probeNorm, -76))}
            to={view.project(row(probeNorm, 76))}
            stroke={violet}
            strokeWidth={2}
            opacity={1}
          />
          <Fig.Point
            at={probe}
            radius={4.5}
            fill={violet}
            stroke="#121214"
            strokeWidth={1.5}
          />
          <Fig.Text at={[14, 282]} attrs={{ 'text-anchor': 'start', fill: gold }}>
            Sharp {range}
          </Fig.Text>
          <Fig.Text at={[306, 282]} attrs={{ fill: violet, 'text-anchor': 'end' }}>
            Probe {Math.round(probeNorm * 100)}%
          </Fig.Text>
        </Fig.Figure>
      </div>
      <p className="m-0 text-[11px] leading-snug text-[var(--fg-muted)]">
        The gold band shows rows the shader leaves sharp. Raise the f-number to widen it.
      </p>
    </div>
  )
}
