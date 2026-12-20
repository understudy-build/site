import * as space from '@understudy-build/figure/space'

export const gold = '#f5d399'
export const white = '#f4f1e8'
/** The ticks of the light pool's dial, as path data. */
export const marks = Array.from({ length: 120 }, (_, i) => {
  const t = (i * Math.PI) / 60
  const r = i % 10 === 0 ? 6.36 : i % 5 === 0 ? 6.22 : 6.1
  const at = (d: number) =>
    `${(d * Math.cos(t)).toFixed(4)} ${(d * Math.sin(t)).toFixed(4)}`
  return `M${at(6)}L${at(r)}`
}).join('')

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
