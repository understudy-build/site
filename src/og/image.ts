import {
  check,
  frame,
  group,
  type Mark,
  type Theme,
  type ViewBox,
} from '@understudy-build/figure'

/**
 * The drawing of a post, shown on its social card and on its home page card, where it plays
 * while the reader hovers. The label is the social card's alt text.
 */
export interface Image {
  label: string
  /**
   * The drawing at a moment of its pass, from 0 up to 1. Moment 0 is the still both cards show,
   * and the pass runs back into it.
   */
  marks: (progress: number) => readonly Mark[]
  /** How long one pass takes. */
  seconds: number
  /** The part of the drawing to show. The frame around the still unless set. */
  viewBox?: ViewBox
  /** Room to leave left of the drawing on the social card to clear the logo, in its own units. */
  logo?: number
  /** The photos to play with, loaded on hover in place of the stills the page embeds. */
  sources?: Mark
}

/** The site's dark theme, as plain values: a PNG has no page CSS to read. */
export const theme = {
  paper: '#131313',
  ink: '#ececea',
  muted: '#a6a6a1',
  accent: '#896cff',
  guide: 0.33,
  weight: 1,
  font: 'JetBrains Mono',
  halo: 5,
} satisfies Theme

/**
 * The drawing at a moment, as one mark. A label with no size of its own is set at 15. The size
 * sits on the marks rather than in a theme, because `frame` and `check` cannot see a theme.
 */
export function draw(image: Image, progress = 0) {
  return group(image.marks(progress), { 'font-size': 15 })
}

/** The still ready to place, and the view that holds it. */
export function view(image: Image) {
  const body = draw(image)
  return { body, viewBox: image.viewBox ?? frame([body], { margin: 0 }) }
}

const moments = Array.from({ length: 24 }, (_, i) => i / 24)

/**
 * The labels a reader cannot read whole, at each moment of the pass they fail in. A dissolve
 * draws a label over its own copy, which still reads whole.
 */
export function problems(image: Image) {
  return moments.flatMap((progress) =>
    check([draw(image, progress)], { viewBox: image.viewBox })
      .filter((problem) => problem.kind !== 'overlap' || problem.other !== problem.label)
      .map((problem) => ({ progress, ...problem })),
  )
}
