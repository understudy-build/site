const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

/**
 * Play the drawing a post card holds while the card is hovered or focused. The player and the
 * drawing load on the first hover, so the page ships neither.
 */
export function hover(card: HTMLAnchorElement, holder: HTMLElement) {
  let stop: Promise<() => Promise<void>> | undefined
  async function start() {
    const { play } = await import('./play')
    return play(holder)
  }
  function enter(event: Event) {
    if (reduced.matches || (event as PointerEvent).pointerType === 'touch') return
    stop ??= start()
  }
  function leave() {
    void stop?.then((stop) => stop())
    stop = undefined
  }
  card.addEventListener('pointerenter', enter)
  card.addEventListener('pointerleave', leave)
  card.addEventListener('focus', enter)
  card.addEventListener('blur', leave)
}
