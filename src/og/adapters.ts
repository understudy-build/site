import { group, guide, path, point, text, type Mark } from '@understudy-build/figure'
import type { Image } from './png'

// The post's adapters figure: each framework plugs into the same core through
// an adapter of its own.
const frameworks = ['React', 'Vue', 'Solid']
const core = { x: 363, y: 146, radius: 68 }
const row = (i: number) => 76 + i * 70

const adapter: Mark[] = [
  path('M-37 -11H-29M-37 0H-29M-37 11H-29M29 -6H37M29 6H37', { strokeWidth: 2 }),
  path('M-29 -18H22L29 -11V18H-29Z', { fill: 'var(--fig-paper)', stroke: 'none' }),
  path('M-29 -18H22L29 -11V18H-29Z', {
    fill: 'var(--fig-accent)',
    stroke: 'none',
    opacity: 0.22,
  }),
  path('M-29 -18H22L29 -11V18H-29Z', { tone: 'accent', strokeWidth: 1.5 }),
  path('M-28 -11H-12L-7 -6H28M-28 11H-12L-7 6H28M-28 0H-17', {
    tone: 'accent',
    strokeWidth: 1.5,
  }),
  point([-16, 0], { radius: 2, tone: 'accent' }),
  point([10, -6], { radius: 3, tone: 'accent', open: true }),
  point([1, 6], { radius: 3, tone: 'accent', open: true }),
]

const calendar: Mark[] = [
  path('M-25 -20H25V22H-25ZM-25 -8H25', { fill: 'var(--fig-paper)', strokeWidth: 1.6 }),
  path('M-14 -24V-15M14 -24V-15', { strokeWidth: 3 }),
  path([-1, 0, 1].map((r) => `M-18 ${7 + 9 * r}h3m8 0h3m8 0h3m8 0h3`).join(''), {
    strokeWidth: 2,
  }),
  point([5.5, 7], { radius: 4.5, tone: 'accent' }),
]

export const adapters: Image = {
  label:
    'React, Vue and Solid each connect through an adapter of their own to one shared core that holds the date logic.',
  marks: [
    text('Frameworks', { at: [76, 26], tone: 'muted' }),
    text('Adapters', { at: [211, 26], tone: 'muted' }),
    text('Shared core', { at: [core.x, 26], tone: 'muted' }),
    guide([211, 44], { to: [211, 249], dashed: true }),
    ...frameworks.map((name, i) =>
      group(
        [
          text(name, { at: [70, 1], attrs: { 'font-size': 19 } }),
          path(
            'M122 0H139Q145 0 151 -6L156 -11H174M122 0H174M139 0Q145 0 151 6L156 11H174',
            { tone: 'muted' },
          ),
          point([122, 0], { radius: 3 }),
          group(adapter, { transform: 'translate(211 0)' }),
          path('M248 -6H253L259 0L253 6H248', { tone: 'accent', strokeWidth: 1.5 }),
        ],
        { transform: `translate(0 ${row(i)})` },
      ),
    ),
    path(
      `M259 ${row(0)}H268Q278 ${row(0)} 278 86V110Q278 120 288 120H310M259 ${row(1)}H310M259 ${row(2)}H268Q278 ${row(2)} 278 206V182Q278 172 288 172H310`,
      { tone: 'accent', strokeWidth: 1.5 },
    ),
    point([core.x, core.y], { radius: core.radius, open: true, strokeWidth: 1.5 }),
    ...[-1, 0, 1].map((i) =>
      point([core.x - Math.sqrt(core.radius ** 2 - (i * 26) ** 2), core.y + i * 26], {
        radius: 3,
        tone: 'accent',
      }),
    ),
    group(calendar, { transform: `translate(${core.x} ${core.y - 19})` }),
    text('Date logic', { at: [core.x, core.y + 25] }),
  ],
  // The figure's own frame, 442 by 264.
  viewBox: [0, 4, 442, 256],
}
