// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dwell } from './dwell'

interface MockMediaQueryList {
  matches: boolean
  addEventListener: (
    type: string,
    listener: EventListener,
    options?: AddEventListenerOptions,
  ) => void
  removeEventListener: (type: string, listener: EventListener) => void
  setMatches: (value: boolean) => void
}

function mockReducedMotion(initial = false): MockMediaQueryList {
  const listeners = new Set<EventListener>()
  const mql: MockMediaQueryList = {
    matches: initial,
    addEventListener(type, listener, options) {
      if (type !== 'change') return
      listeners.add(listener)
      options?.signal?.addEventListener('abort', () => listeners.delete(listener), {
        once: true,
      })
    },
    removeEventListener(type, listener) {
      if (type === 'change') listeners.delete(listener)
    },
    setMatches(value) {
      mql.matches = value
      const event = new Event('change')
      for (const listener of listeners) listener(event)
    },
  }
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(mql))
  return mql
}

function pointer(
  type: string,
  init: { clientX?: number; clientY?: number; pointerType?: string } = {},
) {
  const event = new MouseEvent(type, {
    bubbles: false,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
  })
  Object.defineProperty(event, 'pointerType', { value: init.pointerType ?? 'mouse' })
  return event
}

function makeCard() {
  const card = document.createElement('a')
  card.href = '/blog/example'
  document.body.append(card)
  return card
}

describe('dwell', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockReducedMotion(false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('engages after the pointer settles and disengages on leave', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.dispatchEvent(pointer('pointerenter', { clientX: 20, clientY: 20 }))
    vi.advanceTimersByTime(159)
    expect(enter).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(enter).toHaveBeenCalledTimes(1)
    expect(leave).not.toHaveBeenCalled()

    card.dispatchEvent(pointer('pointerleave'))
    expect(leave).toHaveBeenCalledTimes(1)
  })

  it('ignores a brief pass-through without calling enter or leave', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.dispatchEvent(pointer('pointerenter', { clientX: 0, clientY: 0 }))
    vi.advanceTimersByTime(100)
    card.dispatchEvent(pointer('pointerleave'))
    vi.advanceTimersByTime(500)

    expect(enter).not.toHaveBeenCalled()
    expect(leave).not.toHaveBeenCalled()
  })

  it('does not engage while the cursor keeps traveling across the card', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.dispatchEvent(pointer('pointerenter', { clientX: 0, clientY: 0 }))
    for (let x = 25; x <= 300; x += 25) {
      vi.advanceTimersByTime(60)
      card.dispatchEvent(pointer('pointermove', { clientX: x, clientY: 0 }))
    }
    expect(enter).not.toHaveBeenCalled()

    card.dispatchEvent(pointer('pointerleave'))
    vi.advanceTimersByTime(500)
    expect(enter).not.toHaveBeenCalled()
    expect(leave).not.toHaveBeenCalled()
  })

  it('engages after traveling when the cursor settles, even with micro-jitter', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.dispatchEvent(pointer('pointerenter', { clientX: 0, clientY: 0 }))
    vi.advanceTimersByTime(40)
    card.dispatchEvent(pointer('pointermove', { clientX: 60, clientY: 20 }))
    vi.advanceTimersByTime(40)
    card.dispatchEvent(pointer('pointermove', { clientX: 100, clientY: 30 }))

    // Small drift within tolerance does not reset the dwell timer.
    vi.advanceTimersByTime(80)
    card.dispatchEvent(pointer('pointermove', { clientX: 106, clientY: 34 }))
    vi.advanceTimersByTime(80)

    expect(enter).toHaveBeenCalledTimes(1)
  })

  it('defers while the page scrolls under a stationary cursor', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.dispatchEvent(pointer('pointerenter', { clientX: 50, clientY: 50 }))
    vi.advanceTimersByTime(100)
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersByTime(100)
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersByTime(100)
    expect(enter).not.toHaveBeenCalled()

    vi.advanceTimersByTime(60)
    expect(enter).toHaveBeenCalledTimes(1)
  })

  it('cancels a pending dwell on pointerdown and ignores click-induced focus', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.dispatchEvent(pointer('pointerenter', { clientX: 10, clientY: 10 }))
    vi.advanceTimersByTime(80)
    card.dispatchEvent(pointer('pointerdown'))
    card.focus()
    window.dispatchEvent(pointer('pointerup'))
    vi.advanceTimersByTime(500)

    expect(enter).not.toHaveBeenCalled()
    expect(leave).not.toHaveBeenCalled()
  })

  it('ignores touch pointers', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.dispatchEvent(pointer('pointerenter', { pointerType: 'touch' }))
    vi.advanceTimersByTime(500)

    expect(enter).not.toHaveBeenCalled()
  })

  it('engages on keyboard focus and balances overlapping hover and focus', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.focus()
    expect(enter).toHaveBeenCalledTimes(1)

    card.dispatchEvent(pointer('pointerenter', { clientX: 10, clientY: 10 }))
    vi.advanceTimersByTime(200)
    expect(enter).toHaveBeenCalledTimes(1)

    card.dispatchEvent(pointer('pointerleave'))
    expect(leave).not.toHaveBeenCalled()

    card.blur()
    expect(leave).toHaveBeenCalledTimes(1)
  })

  it('respects prefers-reduced-motion both initially and when toggled live', () => {
    const mql = mockReducedMotion(true)
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    dwell(card, { enter, leave })

    card.dispatchEvent(pointer('pointerenter'))
    vi.advanceTimersByTime(500)
    card.focus()
    expect(enter).not.toHaveBeenCalled()

    card.blur()
    mql.setMatches(false)
    card.dispatchEvent(pointer('pointerenter'))
    vi.advanceTimersByTime(160)
    expect(enter).toHaveBeenCalledTimes(1)

    mql.setMatches(true)
    expect(leave).toHaveBeenCalledTimes(1)
  })

  it('cleans up timers, listeners, and active engagement when aborted', () => {
    const card = makeCard()
    const enter = vi.fn()
    const leave = vi.fn()
    const controller = new AbortController()
    dwell(card, { enter, leave, signal: controller.signal })

    card.dispatchEvent(pointer('pointerenter'))
    vi.advanceTimersByTime(160)
    expect(enter).toHaveBeenCalledTimes(1)

    controller.abort()
    expect(leave).toHaveBeenCalledTimes(1)

    card.dispatchEvent(pointer('pointerenter'))
    vi.advanceTimersByTime(500)
    expect(enter).toHaveBeenCalledTimes(1)
  })
})
