import type { APIRoute, InferGetStaticPropsType } from 'astro'
import { images } from '~/og/images'
import { png } from '~/og/png'

export function getStaticPaths() {
  return Array.from(images, ([slug, image]) => ({ params: { slug }, props: { image } }))
}

type Props = InferGetStaticPropsType<typeof getStaticPaths>

export const GET: APIRoute<Props> = ({ props }) =>
  new Response(new Uint8Array(png(props.image)), {
    headers: { 'Content-Type': 'image/png' },
  })
