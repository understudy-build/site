import {
  buildPlotterScene,
  DEFAULT_ANGLE,
  DEFAULT_PROGRESS,
} from '~/components/demos/Figure/plotter'
import type { Image } from './png'

export const plotter: Image = {
  label:
    'A pen plotter drawn in 3D line work, its pen partway through tracing a five-lobed rosette.',
  marks: [
    buildPlotterScene({
      progress: DEFAULT_PROGRESS,
      angle: DEFAULT_ANGLE,
      hatch: 'contour',
      hidden: false,
    }).mark,
  ],
}
