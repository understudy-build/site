// @vitest-environment jsdom
import { actor } from '@understudy-build/mini-fsm'
import { verify } from '@understudy-build/mini-fsm/verify'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { StateMachineDemo } from './StateMachineDemo'
import { autoSaveMachine } from './autoSaveMachine'
import { paymentMachine } from './paymentMachine'

afterEach(() => {
  vi.useRealTimers()
  cleanup()
})

describe('paymentMachine and autoSaveMachine verification', () => {
  it('verifies every state in paymentMachine is reachable and none are stuck', () => {
    const report = verify(paymentMachine, {
      events: [{ _tag: 'pay', invoice: 'inv-1' }, 'cancel'],
      invokes: {
        paying: { done: ['paid', 'challenged'] },
        confirming: {
          done: [{ _tag: 'paid' }, { _tag: 'redirect', url: 'https://bank.example/3ds' }],
        },
      },
    })

    expect(report).toEqual({ _tag: 'verified', states: 4 })
  })

  it('verifies autoSaveMachine reaches every state and coalesces queued edits', () => {
    const report = verify(autoSaveMachine, {
      events: [{ _tag: 'edit', draft: 'v1' }, 'retry'],
      invokes: {
        saving: { done: [undefined] },
      },
      key: (state) => {
        if (state._tag === 'editing') return 'editing'
        if (state._tag === 'saving') {
          return state.queued !== undefined ? 'saving:queued' : 'saving'
        }
        return state._tag
      },
    })

    expect(report).toEqual({ _tag: 'verified', states: 5 })
  })

  it('coalesces multiple edits during a slow save into one follow-up request', async () => {
    vi.useFakeTimers()
    const saved: Array<string> = []
    let releaseFirst!: () => void

    const doc = actor(autoSaveMachine, {
      deps: {
        save: (draft) => {
          saved.push(draft)
          if (saved.length === 1) {
            return new Promise<void>((resolve) => {
              releaseFirst = resolve
            })
          }
          return Promise.resolve()
        },
      },
    })
    const unsubscribe = doc.subscribe(() => {})

    doc.send({ _tag: 'edit', draft: 'v1' })
    await vi.advanceTimersByTimeAsync(1_500)
    expect(doc.get()).toEqual({ _tag: 'saving', current: 'v1' })
    expect(saved).toEqual(['v1'])

    // Two edits arrive while v1 is still in flight; only the latest is queued.
    doc.send({ _tag: 'edit', draft: 'v2' })
    doc.send({ _tag: 'edit', draft: 'v3' })
    expect(doc.get()).toEqual({ _tag: 'saving', current: 'v1', queued: 'v3' })

    releaseFirst()
    await vi.runAllTimersAsync()
    expect(saved).toEqual(['v1', 'v3'])
    expect(doc.get()).toEqual({ _tag: 'idle' })

    unsubscribe()
  })
})

describe('StateMachineDemo', () => {
  it('reproduces double-charge on implicit flags while mini-fsm charges once', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(createElement(StateMachineDemo))

    await user.click(screen.getByRole('button', { name: 'Double-click Pay' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_200)
    })

    const implicit = screen.getByRole('region', { name: 'Implicit flags implementation' })
    const fsm = screen.getByRole('region', { name: 'Explicit mini-fsm implementation' })

    expect(within(implicit).getByText('charges: 2')).toBeTruthy()
    expect(within(implicit).getByText('BUG: 2 charges sent')).toBeTruthy()
    expect(within(fsm).getByText('charges: 1')).toBeTruthy()
    expect(within(fsm).getByText('state: idle')).toBeTruthy()
  })

  it('reproduces stuck spinner on failure in implicit flags while mini-fsm recovers', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(createElement(StateMachineDemo))

    await user.click(screen.getByRole('button', { name: 'Fail request' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_200)
    })

    const implicit = screen.getByRole('region', { name: 'Implicit flags implementation' })
    const fsm = screen.getByRole('region', { name: 'Explicit mini-fsm implementation' })

    expect(within(implicit).getByText('BUG: stuck spinning')).toBeTruthy()
    expect(within(fsm).getByText('state: idle')).toBeTruthy()
    expect(within(fsm).getByRole('button', { name: 'Pay inv-42' })).toHaveProperty(
      'disabled',
      false,
    )
  })

  it('reproduces ghost confirmation after cancel while mini-fsm aborts the stale request', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(createElement(StateMachineDemo))

    await user.click(screen.getByRole('button', { name: 'Cancel mid-flight' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_200)
    })

    const implicit = screen.getByRole('region', { name: 'Implicit flags implementation' })
    const fsm = screen.getByRole('region', { name: 'Explicit mini-fsm implementation' })

    expect(within(implicit).getByText('BUG: ghost state after cancel')).toBeTruthy()
    expect(within(fsm).getByText('state: idle')).toBeTruthy()
  })
})
