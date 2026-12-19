import {
  guide,
  path,
  point,
  scale,
  text,
  type Mark,
  type Point,
} from '@understudy-build/figure'
import * as space from '@understudy-build/figure/space'

export type ShadingHand = space.Hatch

export interface PlotterViewAngle {
  azimuth: number
  elevation: number
}

export interface PlotterSample {
  x: number
  y: number
  penZ: number
  penDown: boolean
  traceFraction: number
}

export const DEFAULT_ANGLE: PlotterViewAngle = {
  azimuth: -0.72,
  elevation: 0.54,
}

export const DEFAULT_PROGRESS = 0.72
export const VIEW_BOX = [0, 0, 620, 348] as const

const BED_WIDTH = 228
const BED_DEPTH = 164
const BED_HEIGHT = 9
const RAIL_X = 98
const RAIL_Z = 14
const ROD_Z_LOW = 22
const ROD_Z_HIGH = 33
const PEN_LIFT = 13
const PEN_CONTACT = 0.4
const CURVE_SAMPLES = 96

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function easeInOut(t: number) {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

/**
 * 5-lobed epitrochoid-style rosette centered on the drafting sheet.
 * Fits inside [-58, 58] x [-44, 44] so the gantry and carriage stay
 * clear of the end stanchions throughout the full cycle.
 */
function rosettePoint(u: number): Point {
  const theta = u * Math.PI * 2
  const r = 34 + 14.5 * Math.cos(5 * theta) + 5 * Math.cos(10 * theta)
  return [r * Math.cos(theta), r * Math.sin(theta) * 0.84]
}

const fullCurve: readonly Point[] = Array.from({ length: CURVE_SAMPLES + 1 }, (_, i) =>
  rosettePoint(i / CURVE_SAMPLES),
)

export function samplePlotter(progress: number): PlotterSample {
  const p = clamp(progress, 0, 1)
  if (p < 0.08) {
    const [x, y] = fullCurve[0]
    const k = easeInOut(p / 0.08)
    return {
      x,
      y,
      penZ: PEN_LIFT + (PEN_CONTACT - PEN_LIFT) * k,
      penDown: k > 0.85,
      traceFraction: 0,
    }
  }
  if (p <= 0.9) {
    const traceFraction = (p - 0.08) / 0.82
    const [x, y] = rosettePoint(traceFraction)
    return {
      x,
      y,
      penZ: PEN_CONTACT,
      penDown: true,
      traceFraction,
    }
  }
  const [x, y] = fullCurve[0]
  const k = easeInOut((p - 0.9) / 0.1)
  return {
    x,
    y,
    penZ: PEN_CONTACT + (PEN_LIFT - PEN_CONTACT) * k,
    penDown: k < 0.15,
    traceFraction: 1,
  }
}

function polylinePath(pts: readonly Point[]) {
  if (pts.length === 0) return ''
  return (
    'M' +
    pts
      .map(([x, y], index) => `${index === 0 ? '' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`)
      .join('')
  )
}

// Prebuild 3D solids once at module load so orbiting and playback stay fast.
// Cylinder steps >= 12 keep facet angles below the default 0.6 rad crease threshold,
// so guide rods and the pen barrel render as smooth silhouettes without longitudinal lines.
const platen = space.place(
  space.extrude(
    [
      [-BED_WIDTH / 2, -BED_DEPTH / 2],
      [BED_WIDTH / 2, -BED_DEPTH / 2],
      [BED_WIDTH / 2, BED_DEPTH / 2],
      [-BED_WIDTH / 2, BED_DEPTH / 2],
    ],
    { depth: BED_HEIGHT, rim: { bevel: 1.5 } },
  ),
  { at: [0, 0, -BED_HEIGHT] },
)

const stanchion = space.extrude(
  [
    [-7, -6],
    [7, -6],
    [7, 6],
    [-7, 6],
  ],
  { depth: 20, rim: { bevel: 1.2 } },
)
const leftFrontStanchion = space.place(stanchion, { at: [-RAIL_X, -72, 0] })
const leftBackStanchion = space.place(stanchion, { at: [-RAIL_X, 72, 0] })
const rightFrontStanchion = space.place(stanchion, { at: [RAIL_X, -72, 0] })
const rightBackStanchion = space.place(stanchion, { at: [RAIL_X, 72, 0] })

const yRodBase = space.lathe(
  [
    [0, -72],
    [2.6, -72],
    [2.6, 72],
    [0, 72],
  ],
  { steps: 14 },
)
const leftYRod = space.place(yRodBase, {
  rotate: { x: Math.PI / 2 },
  at: [-RAIL_X, 0, RAIL_Z],
})
const rightYRod = space.place(yRodBase, {
  rotate: { x: Math.PI / 2 },
  at: [RAIL_X, 0, RAIL_Z],
})

const truckBase = space.extrude(
  [
    [-8, -11],
    [8, -11],
    [8, 11],
    [-8, 11],
  ],
  { depth: 31, rim: { bevel: 1.5 } },
)
const xRodBase = space.lathe(
  [
    [0, -RAIL_X],
    [2.2, -RAIL_X],
    [2.2, RAIL_X],
    [0, RAIL_X],
  ],
  { steps: 14 },
)

const carriageBlock = space.carve(
  space.extrude(
    [
      [-10, -10],
      [10, -10],
      [10, 10],
      [-10, 10],
    ],
    { depth: 23, rim: { bevel: 1.2 } },
  ),
  space.place(space.box([10, 24, 9]), { at: [0, 0, 11] }),
)

// Technical drafting pen: precision nib cone, stepped grip ring, cylindrical barrel, cap.
const penSolid = space.lathe(
  [
    [0, 0],
    [0.9, 4],
    [2.4, 10],
    [4.4, 14],
    [4.4, 22],
    [5.6, 23],
    [5.6, 26],
    [5.0, 27],
    [5.0, 56],
    [4.2, 59],
    [0, 60],
  ],
  { steps: 20 },
)

const ghostGuidePath = polylinePath(fullCurve) + 'Z'

// Static marks engraved onto the drafting sheet via space.surface.
const staticSheetMarks: readonly Mark[] = [
  path('M-84 -60H84V60H-84Z', { tone: 'muted', strokeWidth: 0.75 }),
  path('M-89 -60H-84V-65 M89 -60H84V-65 M-89 60H-84V65 M89 60H84V65', {
    tone: 'muted',
    strokeWidth: 0.7,
  }),
  scale({
    kind: 'linear',
    from: [-70, 52],
    length: 140,
    steps: 28,
    major: 7,
    majorLength: 6,
    minorLength: 2.5,
    tone: 'muted',
  }),
  scale({
    kind: 'linear',
    from: [0, 0],
    length: 96,
    steps: 16,
    major: 4,
    majorLength: 6,
    minorLength: 2.5,
    tone: 'muted',
    attrs: { transform: 'translate(-76 -48) rotate(90)' },
  }),
  text('X', { at: [77, 52], tone: 'muted', attrs: { 'font-size': 10 } }),
  text('Y', { at: [-76, -54], tone: 'muted', attrs: { 'font-size': 10 } }),
  guide([-58, 0], { to: [58, 0], dashed: true, tone: 'muted', opacity: 0.42 }),
  guide([0, -48], { to: [0, 48], dashed: true, tone: 'muted', opacity: 0.42 }),
  path(ghostGuidePath, {
    tone: 'muted',
    strokeWidth: 0.65,
    opacity: 0.36,
    attrs: { 'stroke-dasharray': '2.5 3.5' },
  }),
]

function plottedMarks(sample: PlotterSample): Mark[] {
  const marks: Mark[] = [...staticSheetMarks]
  marks.push(
    guide([sample.x, sample.y], {
      to: [sample.x, 52],
      dashed: true,
      tone: 'accent',
      opacity: 0.48,
    }),
    guide([sample.x, sample.y], {
      to: [-76, sample.y],
      dashed: true,
      tone: 'accent',
      opacity: 0.48,
    }),
    point([sample.x, 52], { radius: 2.2, tone: 'accent' }),
    point([-76, sample.y], { radius: 2.2, tone: 'accent' }),
  )

  if (sample.traceFraction > 0) {
    const exactIndex = sample.traceFraction * CURVE_SAMPLES
    const whole = Math.floor(exactIndex)
    const pts: Point[] = fullCurve.slice(0, whole + 1)
    if (whole < CURVE_SAMPLES) {
      pts.push([sample.x, sample.y])
    }
    marks.push(
      path(polylinePath(pts), {
        tone: 'accent',
        strokeWidth: 1.85,
      }),
    )
  }

  if (sample.penDown) {
    marks.push(point([sample.x, sample.y], { radius: 2.4, tone: 'accent' }))
  }

  return marks
}

export interface PlotterScene {
  mark: Mark
  sample: PlotterSample
}

export function buildPlotterScene({
  progress,
  angle,
  hatch,
  hidden,
}: {
  progress: number
  angle: PlotterViewAngle
  hatch: ShadingHand
  hidden: boolean
}): PlotterScene {
  const sample = samplePlotter(progress)
  const cam = space.camera({
    origin: [310, 158],
    target: [0, 0, 14],
    azimuth: angle.azimuth,
    elevation: angle.elevation,
    zoom: 1.76,
    distance: 640,
  })

  const { x, y, penZ: z } = sample

  const leftTruck = space.place(truckBase, { at: [-RAIL_X, y, 8] })
  const rightTruck = space.place(truckBase, { at: [RAIL_X, y, 8] })
  const xRodLow = space.place(xRodBase, {
    rotate: { y: Math.PI / 2 },
    at: [0, y, ROD_Z_LOW],
  })
  const xRodHigh = space.place(xRodBase, {
    rotate: { y: Math.PI / 2 },
    at: [0, y, ROD_Z_HIGH],
  })
  const carriage = space.place(carriageBlock, { at: [x, y, 16] })
  const pen = space.place(penSolid, { at: [x, y, z] })

  // Surface marks are y-down, so rotating π about X maps mark (x, y) directly onto model (x, y).
  const sheetSurface = space.surface(plottedMarks(sample), {
    at: [0, 0, 0.25],
    rotate: { x: Math.PI },
  })

  const parts: space.Part[] = [
    { solid: platen, tone: 'muted', weight: 0.9, hidden },
    { solid: leftFrontStanchion, tone: 'muted', weight: 0.85, hidden },
    { solid: leftBackStanchion, tone: 'muted', weight: 0.85, hidden },
    { solid: rightFrontStanchion, tone: 'muted', weight: 0.85, hidden },
    { solid: rightBackStanchion, tone: 'muted', weight: 0.85, hidden },
    { solid: leftYRod, tone: 'muted', weight: 0.85, hidden },
    { solid: rightYRod, tone: 'muted', weight: 0.85, hidden },
    sheetSurface,
    { solid: leftTruck, shade: true, hatch, pitch: 4.6, hidden },
    { solid: rightTruck, shade: true, hatch, pitch: 4.6, hidden },
    { solid: xRodLow, weight: 0.9, hidden },
    { solid: xRodHigh, weight: 0.9, hidden },
    { solid: carriage, shade: true, hatch, pitch: 4.2, hidden },
    { solid: pen, tone: 'accent', shade: true, hatch, pitch: 3.4, weight: 1.15, hidden },
  ]

  const { mark } = space.view(cam, parts, { fade: 0.22 })

  return { mark, sample }
}
