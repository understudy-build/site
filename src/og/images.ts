import { element, type Mark } from '@understudy-build/figure'
import sharp, { type Sharp } from 'sharp'
import { frame } from '~/components/demos/RunwayCamera/plates'
import { WALK_DEMO_META } from '~/components/demos/RunwayCamera/runwayData'
import { drawings } from '.'
import type { Image } from './image'
import { cell, film, pipeline } from './pipeline'
import { page, shots, stage } from './stage'

/** Every drawing, loaded for the build, by post slug. */
export const images: ReadonlyMap<string, Image> = new Map(
  await Promise.all(
    Object.entries(drawings).map(async ([slug, load]) => [slug, await load()] as const),
  ),
)

const jpeg = async (
  file: Sharp,
  { width, quality }: { width: number; quality: number },
) =>
  'data:image/jpeg;base64,' +
  (await file.resize({ width }).jpeg({ quality }).toBuffer()).toString('base64')

// resvg cannot read the WebP contact sheet, and the page should not fetch it to show a still.
// The still's frame is cut out of it as a JPEG, no larger than the card shows it. The film
// strip's two earlier frames show the same picture.
const { width, height, cols, spriteUrl } = WALK_DEMO_META
const sprite = sharp('public' + spriteUrl)
const tile = (await sprite.metadata()).width / cols / width
const [left, top] = cell(frame.index)
const runway = element('g', {
  attrs: { id: film },
  children: [
    element('image', {
      attrs: {
        id: 'runway-still',
        href: await jpeg(
          sprite.extract({
            left: Math.round(left * tile),
            top: Math.round(top * tile),
            width: Math.round(width * tile),
            height: Math.round(height * tile),
          }),
          { width: 384, quality: 80 },
        ),
        x: left,
        y: top,
        width,
        height,
      },
    }),
    ...[1, 2].map((back) => {
      const [x, y] = cell(frame.index - back)
      return element('use', {
        attrs: { href: '#runway-still', transform: `translate(${x - left} ${y - top})` },
      })
    }),
  ],
})

// The page under the stage camera in each theme, no larger than the card shows it.
const screenshots = await Promise.all(
  Object.entries(shots).map(async ([theme, id]) =>
    element('image', {
      attrs: {
        id,
        href: await jpeg(sharp(`public/img/demos/stage-${theme}.jpg`), {
          width: 560,
          quality: 72,
        }),
        ...page,
      },
    }),
  ),
)

const photos = new Map<Image, Mark[]>([
  [pipeline, [runway]],
  [stage, screenshots],
])

/** The photos a drawing shows, embedded for its still. The drawing refers to them by id. */
export function embedded(image: Image) {
  return element('defs', { children: photos.get(image) ?? [] })
}
