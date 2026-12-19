import * as space from '@understudy-build/figure/space'

// StageEngine's Y-up convention. One world unit spans 100 screenshot pixels.
export type Point = readonly [number, number, number]
export type XY = readonly [number, number]
export type Angle = { azimuth: number; elevation: number }
export type Shot = 'Sweep' | 'Spring'
export const fps = 30
export const duration = { Sweep: 8, Spring: 4 }
export const lens = 35
export const tangent = 10.125 / lens
export const radians = Math.PI / 180

export function add(a: Point, b: Point): Point {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
export function scale(v: Point, n: number): Point {
  return [v[0] * n, v[1] * n, v[2] * n]
}
export function clamp(value: number, [lo, hi]: XY) {
  return Math.min(hi, Math.max(lo, value))
}

function ease(t: number) {
  const x = clamp(t, [0, 1])
  return x < 0.5 ? 4 * x ** 3 : 1 - 4 * (1 - x) ** 3
}

// The same two damped moves as the article's --motion stream.
function spring(t: number) {
  const push = Math.max(0, t - 0.35)
  const pull = t - 2.6
  return t < 2.6
    ? 15.2 - 3 * (1 - Math.exp(-3.6 * push) * Math.cos(5.2 * push))
    : 12.2 + 2.4 * (1 - Math.exp(-3.4 * pull) * Math.cos(4.8 * pull))
}

export function sample(shot: Shot, frame: number) {
  const t = frame / fps
  if (shot === 'Spring')
    return {
      distance: +spring(t).toFixed(4),
      azimuth: +(-11 + 16 * (t / 4)).toFixed(4),
      elevation: 60,
      target: [0, 0, 0] as Point,
      wipe: 0,
    }
  const along = ease(t / 8)
  const push = ease(t / 3) - ease((t - 5) / 3)
  return {
    distance: 12.8 - 5.3 * push,
    azimuth: -23 + 51 * along,
    elevation: 55 + 13 * push,
    target: [-1.4 + 3 * along, 0, -0.5 + 2 * push] as Point,
    wipe: ease((t - 3.2) / 1.6),
  }
}

export type Pose = ReturnType<typeof sample>
// Figure uses Z up. Keep the shot, pointer controls and CSS film in StageEngine coordinates.
function toSpace([x, y, z]: Point): space.Point3 {
  return [x, -z, y]
}
function fromSpace([x, y, z]: space.Point3): Point {
  return [x, z, -y]
}
function orientation(angle: Angle) {
  return { azimuth: (angle.azimuth - 90) * radians, elevation: angle.elevation * radians }
}

function mount(pose: Pose) {
  const film = space.camera(orientation(pose))
  const forward = scale(fromSpace(film.out), -1)
  const eye = add(pose.target, scale(forward, -pose.distance))
  return { film, forward, eye }
}

export function travel(shot: Shot) {
  return Array.from({ length: duration[shot] * fps }, (_, frame) =>
    toSpace(mount(sample(shot, frame)).eye),
  )
}

export function camera(pose: Pose) {
  const { film, forward, eye } = mount(pose)
  const right = fromSpace(film.right)
  const up = fromSpace(film.up)
  const body: space.Pose = { at: toSpace(eye), axes: [film.right, film.up, film.out] }
  const rays = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ].map(([x, y]) =>
    add(forward, add(scale(right, (x * tangent * 16) / 9), scale(up, y * tangent))),
  )
  const footprint = rays.map((ray) => add(eye, scale(ray, -eye[1] / ray[1])))
  return { eye, right, up, forward, rays, footprint, body }
}

// The observer is a separate drafting view. Rotating it never changes the recorded frame.
export function observer(angle: Angle, eye: Point) {
  const angles = orientation(angle)
  const [offset, height] = space.camera(angles).project(toSpace(eye))
  const tilt = Math.sin(angles.elevation)
  // Keep the lens reachable even when the observer looks along the camera axis.
  const unit = Math.min(
    27,
    286 / Math.max(1, 1.8 - height),
    132 / (8.5 * tilt),
    100 / Math.max(1, height),
    310 / Math.max(1, Math.abs(offset)),
  )
  const scene = space.camera({ ...angles, origin: [420, 342], zoom: unit })
  const [cos, sin] = scene.right
  // Node and browsers differ by a few ulps for trig. Round only SVG coordinates.
  const screen = (point: space.Point3): XY => {
    const [x, y] = scene.project(point)
    return [+x.toFixed(4), +y.toFixed(4)]
  }
  const project = (point: Point) => screen(toSpace(point))
  const floor = ([x, y]: XY): Point => {
    const u = (x - 420) / unit,
      v = (y - 342) / (unit * tilt)
    return [u * cos + v * sin, 0, -u * sin + v * cos]
  }
  return {
    scene,
    screen,
    project,
    floor,
    monitorLeft: project(eye)[0] > 558,
    matrix: `matrix(${[unit * cos, unit * sin * tilt, -unit * sin, unit * cos * tilt].map((n) => n.toFixed(5)).join(' ')} 420 342)`,
  }
}
