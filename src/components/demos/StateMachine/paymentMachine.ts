import { machine, matches } from '@understudy-build/mini-fsm'

export type Payment =
  | { readonly _tag: 'idle' }
  | { readonly _tag: 'paying'; readonly invoice: string }
  | { readonly _tag: 'confirming'; readonly invoice: string }
  | { readonly _tag: 'redirecting'; readonly invoice: string }

export type PaymentEvent =
  { readonly _tag: 'pay'; readonly invoice: string } | { readonly _tag: 'cancel' }

export type PaymentOutput =
  | { readonly _tag: 'paid'; readonly invoice: string }
  | { readonly _tag: 'redirect'; readonly url: string }
  | { readonly _tag: 'payFailed'; readonly message: string }

export type PaymentDeps = {
  readonly pay: (
    invoice: string,
    options: { readonly signal: AbortSignal },
  ) => Promise<'paid' | 'challenged'>
  readonly confirm: (
    invoice: string,
    options: { readonly signal: AbortSignal },
  ) => Promise<
    { readonly _tag: 'paid' } | { readonly _tag: 'redirect'; readonly url: string }
  >
}

export const isPaymentBusy = (state: Payment) => matches(state, 'paying', 'confirming')

export const paymentMachine = machine<{
  state: Payment
  event: PaymentEvent
  output: PaymentOutput
  deps: PaymentDeps
}>()({
  initial: { _tag: 'idle' },
  on: {
    cancel: {
      from: ['paying', 'confirming'],
      handle: () => ({ _tag: 'idle' }),
    },
  },
  states: {
    idle: {
      to: ['paying'],
      on: {
        pay: (_, { invoice }) => ({ _tag: 'paying', invoice }),
      },
    },
    paying: {
      to: ['idle', 'confirming'],
      invoke: (task) =>
        task({
          run: ({ invoice }, { deps, signal }) => deps.pay(invoice, { signal }),
          done: ({ invoice }, result, emit) => {
            if (result === 'challenged') return { _tag: 'confirming', invoice }
            emit({ _tag: 'paid', invoice })
            return { _tag: 'idle' }
          },
          fail: (_, error, emit) => {
            emit({
              _tag: 'payFailed',
              message: error instanceof Error ? error.message : 'Payment failed',
            })
            return { _tag: 'idle' }
          },
        }),
    },
    confirming: {
      to: ['idle', 'redirecting'],
      invoke: (task) =>
        task({
          run: ({ invoice }, { deps, signal }) => deps.confirm(invoice, { signal }),
          done: ({ invoice }, result, emit) => {
            if (result._tag === 'paid') {
              emit({ _tag: 'paid', invoice })
              return { _tag: 'idle' }
            }
            emit({ _tag: 'redirect', url: result.url })
            return { _tag: 'redirecting', invoice }
          },
          fail: (_, error, emit) => {
            emit({
              _tag: 'payFailed',
              message: error instanceof Error ? error.message : 'Confirmation failed',
            })
            return { _tag: 'idle' }
          },
        }),
    },
    redirecting: {
      to: ['idle'],
      after: {
        ms: 3_000,
        to: () => ({ _tag: 'idle' }),
      },
    },
  },
})
