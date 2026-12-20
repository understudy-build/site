import { resolve } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import { drawing, element, group, toSvg } from '@understudy-build/figure'
import { theme, view, type Image } from './image'
import { embedded } from './images'

// The size X, LinkedIn and Slack crop least.
const WIDTH = 1200
const HEIGHT = 630
const MARGIN = 44

// The custom properties the drawings use beyond Figure's own, at their dark values.
const tokens = {
  '--accent-ink': '#120a33',
  '--panel-2': '#212121',
  '--queued': '#b19bff',
  '--delivered': '#75d8b8',
  '--gate': '#ac98ff',
  '--review': '#f6d195',
  '--slab': '#292537',
  '--slab-back': '#0c0b11',
  '--lens': '#ac98ff',
  '--key': '#f5d399',
  '--pool': '#ffe2af',
  '--floor': '#121213',
  '--floor-edge': '#464542',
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
export function png(image: Image) {
  const { body, viewBox } = view(image)
  const [x, y, width, height] = viewBox
  const clear = image.logo ?? 0
  const card = drawing({ viewBox: [0, 0, WIDTH, HEIGHT], label: image.label, theme }, [
    element('svg', {
      attrs: {
        x: MARGIN,
        y: MARGIN,
        width: WIDTH - 2 * MARGIN,
        height: HEIGHT - 2 * MARGIN,
        viewBox: [x - clear, y, width + clear, height].join(' '),
      },
      children: [embedded(image), body],
    }),
    logo,
  ])
  const svg = Object.entries(tokens).reduce(
    (text, [name, value]) => text.replaceAll(`var(${name})`, value),
    toSvg(card),
  )
  return new Resvg(svg, {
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
