const DEFAULT_DELAY_MS = 160
const DEFAULT_TOLERANCE_PX = 14

type PointerState =
  | { kind: 'idle' }
  | {
      kind: 'pending'
      x: number
      y: number
      timer: ReturnType<typeof setTimeout>
    }
  | { kind: 'active' }

export interface DwellOptions {
  /** Called once when the pointer settles on the element or keyboard focus lands on it. */
  enter: () => void
  /** Called once when the pointer leaves, focus blurs, reduced motion activates, or `signal` aborts. */
  leave: () => void
  /** Delay in milliseconds the pointer must stay within `tolerance` before `enter` runs. */
  delay?: number
  /** Distance in pixels the pointer may drift without resetting the dwell timer. */
  tolerance?: number
  /** Aborts listeners, pending timers, and active engagement. */
  signal?: AbortSignal
}

/**
 * Engage an element only when a pointer settles on it (or keyboard focus lands on it), ignoring
 * brief pass-throughs, steady travel across the element, scrolling past a stationary cursor, and
 * pointer clicks/taps. Guarantees balanced `enter` / `leave` transitions.
 */
export function dwell(
  target: HTMLElement,
  {
    enter,
    leave,
    delay = DEFAULT_DELAY_MS,
    tolerance = DEFAULT_TOLERANCE_PX,
    signal,
  }: DwellOptions,
) {
  if (signal?.aborted) return

  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  let pointer: PointerState = { kind: 'idle' }
  let pointerDown = false
  let focused = false
  let engaged = false

  function sync() {
    const next = !reduced?.matches && (pointer.kind === 'active' || focused)
    if (next === engaged) return
    engaged = next
    if (next) enter()
    else leave()
  }

  function clearPending() {
    if (pointer.kind !== 'pending') return
    clearTimeout(pointer.timer)
    window.removeEventListener('scroll', onScroll)
    pointer = { kind: 'idle' }
  }

  function clearPointerDown() {
    pointerDown = false
    window.removeEventListener('pointerup', clearPointerDown)
    window.removeEventListener('pointercancel', clearPointerDown)
  }

  function arm(x: number, y: number) {
    if (pointer.kind === 'pending') clearTimeout(pointer.timer)
    else window.addEventListener('scroll', onScroll, { passive: true })

    pointer = {
      kind: 'pending',
      x,
      y,
      timer: setTimeout(() => {
        window.removeEventListener('scroll', onScroll)
        pointer = { kind: 'active' }
        sync()
      }, delay),
    }
  }

  function onScroll() {
    if (pointer.kind !== 'pending') return
    arm(pointer.x, pointer.y)
  }

  function onPointerEnter(event: PointerEvent) {
    if (event.pointerType === 'touch' || reduced?.matches) return
    if (pointer.kind === 'active') return
    arm(event.clientX, event.clientY)
  }

  function onPointerMove(event: PointerEvent) {
    if (pointer.kind !== 'pending' || event.pointerType === 'touch') return
    if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > tolerance) {
      arm(event.clientX, event.clientY)
    }
  }

  function onPointerDown() {
    clearPending()
    if (pointerDown) return
    pointerDown = true
    window.addEventListener('pointerup', clearPointerDown, listenerOptions)
    window.addEventListener('pointercancel', clearPointerDown, listenerOptions)
  }

  function onPointerLeave() {
    clearPending()
    if (pointer.kind === 'active') {
      pointer = { kind: 'idle' }
      sync()
    }
  }

  function onFocus() {
    if (reduced?.matches || pointerDown) return
    focused = true
    sync()
  }

  function onBlur() {
    if (!focused) return
    focused = false
    sync()
  }

  function onReducedChange() {
    if (!reduced?.matches) return
    clearPending()
    pointer = { kind: 'idle' }
    focused = false
    sync()
  }

  const listenerOptions = signal ? { signal } : undefined
  target.addEventListener('pointerenter', onPointerEnter, listenerOptions)
  target.addEventListener('pointermove', onPointerMove, listenerOptions)
  target.addEventListener('pointerdown', onPointerDown, listenerOptions)
  target.addEventListener('pointerleave', onPointerLeave, listenerOptions)
  target.addEventListener('pointercancel', onPointerLeave, listenerOptions)
  target.addEventListener('focus', onFocus, listenerOptions)
  target.addEventListener('blur', onBlur, listenerOptions)
  reduced?.addEventListener('change', onReducedChange, listenerOptions)

  signal?.addEventListener(
    'abort',
    () => {
      clearPending()
      clearPointerDown()
      pointer = { kind: 'idle' }
      focused = false
      if (engaged) {
        engaged = false
        leave()
      }
    },
    { once: true },
  )
}
