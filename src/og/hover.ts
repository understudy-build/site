import { dwell } from '~/lib/dwell'

/**
 * Play the drawing a post card holds while the reader dwells on or focuses the card. The player
 * and the drawing load on the first intentional hover, so the page ships neither.
 */
export function hover(
  card: HTMLAnchorElement,
  holder: HTMLElement,
  signal?: AbortSignal,
) {
  let session: AbortController | undefined
  let stop: Promise<() => Promise<void>> | undefined

  async function start(sessionSignal: AbortSignal) {
    const { play } = await import('./play')
    if (sessionSignal.aborted) return async () => {}
    return play(holder, sessionSignal)
  }

  dwell(card, {
    signal,
    enter() {
      session = new AbortController()
      stop = start(session.signal)
    },
    leave() {
      session?.abort()
      session = undefined
      const current = stop
      stop = undefined
      void current?.then((stop) => stop())
    },
  })
}
