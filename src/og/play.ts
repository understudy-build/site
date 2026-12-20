import { toElement } from '@understudy-build/figure/dom'
import { drawings } from '.'
import { draw, type Image } from './image'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const fade = 300

/** Swap the stills a page embeds for the photos its drawing plays with, once they have loaded. */
async function develop(photos: Element, { sources }: Image) {
  if (!sources || photos.hasAttribute('data-developed')) return
  const next = toElement(sources)
  await Promise.all(
    [next, ...next.querySelectorAll('image')]
      .filter((photo) => photo.hasAttribute('href'))
      .map((photo) => {
        const file = document.createElement('img')
        file.src = photo.getAttribute('href')!
        return file.decode()
      }),
  )
  photos.replaceChildren(next)
  photos.setAttribute('data-developed', '')
}

/**
 * Play the drawing of a post card over its still, starting from the still. The pass repeats
 * until the returned function stops it, which fades the still back in.
 */
export async function play(holder: HTMLElement) {
  const svg = holder.querySelector('svg')!
  const still = svg.querySelector<SVGElement>('[data-still]')!
  const image = await drawings[holder.dataset.drawing!]()
  await develop(svg.querySelector('[data-photos]')!, image)

  // A pass still fading out gives way to this one.
  for (const stale of svg.querySelectorAll('[data-pass]')) stale.remove()
  for (const animation of still.getAnimations()) animation.cancel()
  const pass = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  pass.setAttribute('data-pass', '')
  still.after(pass)
  still.style.opacity = '0'

  const start = performance.now()
  function paint(now: number) {
    if (!pass.isConnected) return
    if (reduced.matches) {
      pass.remove()
      still.style.opacity = ''
      return
    }
    const progress = (Math.max(0, now - start) / 1000 / image.seconds) % 1
    pass.replaceChildren(toElement(draw(image, progress)))
    requestAnimationFrame(paint)
  }
  paint(start)

  return async function stop() {
    if (!pass.isConnected) return
    still.style.opacity = ''
    still.animate({ opacity: [0, 1] }, fade)
    await pass.animate({ opacity: [1, 0] }, fade).finished.catch(() => {})
    pass.remove()
  }
}
