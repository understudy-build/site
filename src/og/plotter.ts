import {
  buildPlotterScene,
  DEFAULT_ANGLE,
  DEFAULT_PROGRESS,
} from '~/components/demos/Figure/plotter'
import type { Image } from './image'
import { dissolve, phase } from './pass'

const scene = (progress: number) =>
  buildPlotterScene({ progress, angle: DEFAULT_ANGLE, hatch: 'contour', hidden: false })
    .mark

// The share of the pass the finished rosette takes to fade off the sheet, and the moment the
// pen completes it. The pen draws for the rest of the pass.
const clearing = 0.07
const done = (1 - DEFAULT_PROGRESS) * (1 - clearing)

export const plotter: Image = {
  label:
    'A pen plotter drawn in 3D line work, its pen partway through tracing a five-lobed rosette.',
  seconds: 10,
  // The pen finishes the rosette and lifts. The rosette fades off the sheet under the waiting
  // pen, which then draws it again up to the still.
  marks: (progress) => {
    if (progress < done) return [scene(DEFAULT_PROGRESS + progress / (1 - clearing))]
    if (progress >= done + clearing)
      return [scene((progress - done - clearing) / (1 - clearing))]
    return [dissolve([scene(1), scene(0)], phase(progress, [done, done + clearing]))]
  },
}
