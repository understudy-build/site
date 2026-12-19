import type { Step } from '@understudy-build/mini-fsm'
import {
  paymentMachine as machine,
  type Payment,
  type PaymentOutput,
} from './paymentMachine'

// Exercise the same handlers as the live demo, without running requests or timers.
function entered(step: Step<Payment, PaymentOutput>) {
  if (step._tag !== 'entered') throw new Error('Expected the payment to change states')
  return step
}

const paying = entered(
  machine.transition(machine.initial, { _tag: 'pay', invoice: 'INV-42' }),
)
export const confirming = entered(machine.done(paying.state, 'challenged'))
export const redirecting = entered(
  machine.done(confirming.state, { _tag: 'redirect', url: 'https://bank.example/3ds' }),
)

function exits(state: Payment) {
  const paid = state._tag === 'paying' ? 'paid' : { _tag: 'paid' }
  return [
    { label: 'paid', step: entered(machine.done(state, paid)) },
    { label: 'fail', step: entered(machine.fail(state, new Error('Declined'))) },
    { label: 'cancel', step: entered(machine.transition(state, 'cancel')) },
  ]
}

export const branches = [
  { entry: paying, trigger: 'pay', exits: exits(paying.state) },
  { entry: confirming, trigger: 'challenged', exits: exits(confirming.state) },
  {
    entry: redirecting,
    trigger: 'redirect',
    exits: [{ label: 'after 3 s', step: entered(machine.after(redirecting.state)) }],
  },
]
