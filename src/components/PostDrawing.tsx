import * as Fig from '@understudy-build/figure/react'
import { view } from '~/og/image'
import { embedded, images } from '~/og/images'

/**
 * The still of the post's drawing, placed like a StudyDrawing. The home page plays the drawing
 * named by `data-drawing` over the still while the card is hovered.
 */
export function PostDrawing({ slug }: { slug: string }) {
  const image = images.get(slug)
  if (!image) return null
  const { body, viewBox } = view(image)
  return (
    <div
      aria-hidden="true"
      data-drawing={slug}
      className="border-line border-b bg-[radial-gradient(ellipse_at_center,var(--panel-2),var(--bg))] p-3"
    >
      <Fig.Figure
        viewBox={viewBox}
        label={image.label}
        attrs={{ class: 'block h-[9.5rem] w-full', style: 'background:transparent' }}
      >
        <g data-photos="">
          <Fig.Mark of={embedded(image)} />
        </g>
        <g data-still="">
          <Fig.Mark of={body} />
        </g>
      </Fig.Figure>
    </div>
  )
}
