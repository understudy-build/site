import { path, text, type Mark, type Point, type Style } from '@understudy-build/figure'

/** A polyline through the points, as path data. */
export function line(points: readonly Point[]) {
  return 'M' + points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')
}

/** A rectangle from its top left corner, as path data. */
export function box([x, y]: Point, [width, height]: Point) {
  return `M${x} ${y}h${width}v${height}h${-width}Z`
}

/** A full circle, as path data. */
export function ring([x, y]: Point, radius: number) {
  return `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`
}

/** A filled arrowhead with its tip at `to`, pointing away from `from`. */
export function head(
  [x1, y1]: Point,
  { to: [x2, y2], size = 10, ...style }: Style & { to: Point; size?: number },
): Mark {
  const length = Math.hypot(x2 - x1, y2 - y1)
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length]
  const back = (side: number): Point => [
    x2 - ux * size - uy * size * 0.45 * side,
    y2 - uy * size + ux * size * 0.45 * side,
  ]
  return path(line([[x2, y2], back(1), back(-1)]) + 'Z', {
    fill: 'currentColor',
    strokeWidth: 1,
    ...style,
  })
}

/**
 * A square bracket under the span from a point to `to` on the same level, with its label
 * beneath. A negative `drop` puts both above.
 */
export function bracket(
  [from, y]: Point,
  {
    to,
    label,
    drop = 14,
    ...style
  }: Style & { to: number; label: string; drop?: number },
): Mark[] {
  const tick = Math.sign(drop) * 8
  return [
    path(`M${from} ${y + drop - tick}v${tick}H${to}v${-tick}`, style),
    text(label, { at: [(from + to) / 2, y + drop + tick * 2.2], ...style }),
  ]
}
