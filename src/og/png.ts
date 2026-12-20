import { resolve } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import {
  check,
  drawing,
  element,
  frame,
  group,
  toSvg,
  type Mark,
  type Theme,
  type ViewBox,
} from '@understudy-build/figure'

/** The drawing on a post's social card. The label is the card's alt text. */
export interface Image {
  label: string
  marks: readonly Mark[]
  /** The part of the drawing to show. The frame around its marks unless set. */
  viewBox?: ViewBox
}

// The size X, LinkedIn and Slack crop least.
const WIDTH = 1200
const HEIGHT = 630
const MARGIN = 44

// The site's dark theme, as plain values: a PNG has no page CSS to read.
const theme = {
  paper: '#131313',
  ink: '#ececea',
  muted: '#a6a6a1',
  accent: '#896cff',
  guide: 0.33,
  weight: 1,
  font: 'JetBrains Mono',
  halo: 5,
} satisfies Theme

// A label with no size of its own is set at 15. The size sits on the marks
// rather than in the theme, because `frame` and `check` cannot see a theme.
const sized = (marks: readonly Mark[]) => group(marks, { 'font-size': 15 })

/** The labels a reader cannot read whole on the card. */
export function problems({ marks, viewBox }: Image) {
  return check([sized(marks)], { viewBox })
}

// resvg reads TrueType only, and the site's font package ships WOFF2. This
// file is JetBrains Mono Regular 2.242 (SIL Open Font License 1.1).
const font = resolve('src/og/JetBrainsMono-Regular.ttf')

function brick(x: number, y: number, attrs = {}) {
  return element('rect', {
    attrs: {
      x,
      y,
      width: 17,
      height: 17,
      rx: 2.5,
      fill: theme.ink,
      stroke: 'none',
      ...attrs,
    },
  })
}

// The brick mark of the understudy.build logo, 58 by 100.
const logo = group(
  [
    ...[22, 42, 62, 82].map((y) => brick(0, y)),
    brick(20, 82),
    ...[82, 62, 42].map((y) => brick(40, y)),
    ...[30.5, 50.5, 70.5].map((cy) =>
      element('circle', {
        attrs: { cx: 28.5, cy, r: 1.8, fill: theme.ink, opacity: 0.35, stroke: 'none' },
      }),
    ),
    element('rect', {
      attrs: {
        x: 41,
        y: 23,
        width: 15,
        height: 15,
        rx: 2,
        stroke: theme.ink,
        'stroke-opacity': 0.4,
        'stroke-width': 1.5,
        'stroke-dasharray': '2.5 2.5',
      },
    }),
    brick(41, 2, { fill: '#7c5cff', transform: 'rotate(-12 49.5 10.5)' }),
  ],
  { transform: `translate(${MARGIN} ${MARGIN}) scale(0.85)` },
)

/** Fit the drawing to the card, whatever units it was drawn in. */
export function png({ label, marks, viewBox }: Image) {
  const body = sized(marks)
  const card = drawing({ viewBox: [0, 0, WIDTH, HEIGHT], label, theme }, [
    element('svg', {
      attrs: {
        x: MARGIN,
        y: MARGIN,
        width: WIDTH - 2 * MARGIN,
        height: HEIGHT - 2 * MARGIN,
        viewBox: (viewBox ?? frame([body], { margin: 0 })).join(' '),
      },
      children: [body],
    }),
    logo,
  ])
  return new Resvg(toSvg(card), {
    fitTo: { mode: 'width', value: WIDTH },
    font: {
      fontFiles: [font],
      loadSystemFonts: false,
      defaultFontFamily: 'JetBrains Mono',
    },
  })
    .render()
    .asPng()
}
