import { match } from '@understudy-build/mini-fsm'
import { useMachine } from '@understudy-build/mini-fsm/react'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { paymentMachine, type Payment } from './paymentMachine'

type NetworkOutcome = 'paid' | 'challenged' | 'error'
type LatencyMode = 'fast' | 'slow'

interface LogEntry {
  readonly id: number
  readonly text: string
  readonly tone: 'neutral' | 'ok' | 'warn' | 'error'
}

const INVOICE_ID = 'inv-42'
const LATENCY_MS: Record<LatencyMode, number> = {
  fast: 240,
  slow: 850,
}
const MAX_LOGS = 5
const STATES: ReadonlyArray<Payment['_tag']> = [
  'idle',
  'paying',
  'confirming',
  'redirecting',
]

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      window.clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function appendLog(
  list: ReadonlyArray<LogEntry>,
  entry: LogEntry,
): ReadonlyArray<LogEntry> {
  return [entry, ...list].slice(0, MAX_LOGS)
}

function toneColor(tone: LogEntry['tone']): string {
  if (tone === 'error') return 'var(--chart-4)'
  if (tone === 'warn') return 'var(--chart-2)'
  if (tone === 'ok') return 'var(--chart-6)'
  return 'var(--fg-muted)'
}

function useEventLog() {
  const [logs, setLogs] = useState<ReadonlyArray<LogEntry>>([])
  const nextLogId = useRef(1)

  const pushLog = (text: string, tone: LogEntry['tone'] = 'neutral') => {
    const id = nextLogId.current++
    setLogs((prev) => appendLog(prev, { id, text, tone }))
  }

  return [logs, pushLog] as const
}

interface ImplicitPanelProps {
  readonly outcome: NetworkOutcome
  readonly latencyMs: number
  readonly triggerRef: React.RefObject<{
    pay: () => void
    cancel: () => void
  } | null>
}

function ImplicitPaymentPanel({ outcome, latencyMs, triggerRef }: ImplicitPanelProps) {
  const [isPaying, setIsPaying] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [isCancelled, setIsCancelled] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [charges, setCharges] = useState(0)
  const [logs, pushLog] = useEventLog()
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Intentionally mirrors three common implicit-state bugs found in production:
  // 1. No in-flight guard on Pay -> double-clicks send duplicate charges.
  // 2. No finally block -> a rejected promise leaves isPaying stuck at true.
  // 3. No AbortSignal / generation check -> a late response mutates state after Cancel.
  const handlePay = () => {
    const requestOutcome = outcome
    const requestDelay = latencyMs
    setError(null)
    setIsCancelled(false)
    setIsPaying(true)
    setCharges((count) => count + 1)
    pushLog(`POST /pay (${requestOutcome})`, 'neutral')

    const run = async () => {
      await wait(requestDelay)
      if (!mountedRef.current) return

      if (requestOutcome === 'error') {
        setError('502 Gateway Timeout')
        pushLog('pay() rejected, setIsPaying(false) skipped', 'error')
        return
      }

      setIsPaying(false)
      if (requestOutcome === 'challenged') {
        setIsConfirming(true)
        pushLog('pay() -> challenged (opened confirmation)', 'warn')
        await wait(requestDelay)
        if (!mountedRef.current) return
        setIsConfirming(false)
        setIsRedirecting(true)
        pushLog('confirm() -> bank redirect', 'warn')
        return
      }

      pushLog('pay() -> paid', 'ok')
    }

    void run()
  }

  const handleCancel = () => {
    setIsPaying(false)
    setIsConfirming(false)
    setIsRedirecting(false)
    setIsCancelled(true)
    pushLog('Cancel clicked (in-flight request still running)', 'warn')
  }

  useImperativeHandle(triggerRef, () => ({
    pay: handlePay,
    cancel: handleCancel,
  }))

  const stuckSpinning = isPaying && error !== null
  const ghostAfterCancel = isCancelled && (isConfirming || isRedirecting)
  const duplicateCharge = charges > 1
  const faultLabel = stuckSpinning
    ? 'BUG: stuck spinning'
    : ghostAfterCancel
      ? 'BUG: ghost state after cancel'
      : duplicateCharge
        ? `BUG: ${charges} charges sent`
        : null

  return (
    <section
      aria-label="Implicit flags implementation"
      className="flex flex-col gap-2.5 border border-[var(--line)] bg-[var(--panel-2)] p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold">Implicit flags (useState)</span>
        <span
          className="text-[11px] font-semibold"
          style={{
            color: duplicateCharge ? 'var(--chart-4)' : 'var(--fg-muted)',
          }}
        >
          charges: {charges}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={handlePay}
          className="cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2.5 py-1 text-[11px] font-semibold text-[var(--fg)] hover:border-[var(--accent)]"
        >
          {isPaying ? 'Paying...' : `Pay ${INVOICE_ID}`}
        </button>
        <button
          type="button"
          onClick={handleCancel}
          disabled={!isPaying && !isConfirming && !isRedirecting}
          className="cursor-pointer border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Cancel
        </button>
        {faultLabel ? (
          <span
            role="status"
            className="border px-1.5 py-0.5 text-[10px] font-semibold"
            style={{
              borderColor: 'var(--chart-4)',
              color: 'var(--chart-4)',
            }}
          >
            {faultLabel}
          </span>
        ) : null}
      </div>

      {/* Boolean soup inspector */}
      <div className="border border-[var(--line)] bg-[var(--panel)] p-2">
        <div className="mb-1 text-[10px] tracking-wide text-[var(--fg-faint)] uppercase">
          Scattered state (2^4 = 16 flag combinations + error)
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
          <FlagRow label="isPaying" value={String(isPaying)} danger={stuckSpinning} />
          <FlagRow
            label="isConfirming"
            value={String(isConfirming)}
            danger={isCancelled && isConfirming}
          />
          <FlagRow
            label="isRedirecting"
            value={String(isRedirecting)}
            danger={isCancelled && isRedirecting}
          />
          <FlagRow
            label="isCancelled"
            value={String(isCancelled)}
            danger={ghostAfterCancel}
          />
          <div className="col-span-2 flex items-center justify-between border-t border-[var(--line)] pt-1">
            <span className="text-[var(--fg-muted)]">error</span>
            <span style={{ color: error ? 'var(--chart-4)' : 'var(--fg-faint)' }}>
              {error ?? 'null'}
            </span>
          </div>
        </div>
      </div>

      {/* Log */}
      <LogList empty="Click Pay or run a scenario above." entries={logs} />
    </section>
  )
}

interface FsmPanelProps {
  readonly outcome: NetworkOutcome
  readonly latencyMs: number
  readonly triggerRef: React.RefObject<{
    pay: () => void
    cancel: () => void
  } | null>
}

function ExplicitFsmPanel({ outcome, latencyMs, triggerRef }: FsmPanelProps) {
  const [charges, setCharges] = useState(0)
  const [logs, pushLog] = useEventLog()

  const [payment, send, can] = useMachine(paymentMachine, {
    deps: {
      pay: async (_invoice, { signal }) => {
        const requestOutcome = outcome
        setCharges((count) => count + 1)
        pushLog(`invoke.pay (${requestOutcome})`, 'neutral')
        await wait(latencyMs, signal)
        if (requestOutcome === 'error') {
          throw new Error('502 Gateway Timeout')
        }
        return requestOutcome
      },
      confirm: async (_invoice, { signal }) => {
        pushLog('invoke.confirm', 'neutral')
        await wait(latencyMs, signal)
        return { _tag: 'redirect', url: 'https://bank.example/3ds' } as const
      },
    },
    onStep: ({ prev, trigger, step }) => {
      if (step._tag === 'ignored') {
        const name = trigger._tag === 'event' ? trigger.event._tag : trigger._tag
        pushLog(`ignored ${name} in ${prev._tag}`, 'warn')
        return
      }
      if (step._tag === 'entered') {
        const name = trigger._tag === 'event' ? trigger.event._tag : trigger._tag
        pushLog(`${prev._tag} --${name}--> ${step.state._tag}`, 'neutral')
      }
    },
    onOutput: {
      paid: ({ invoice }) => pushLog(`output: paid (${invoice})`, 'ok'),
      redirect: ({ url }) => pushLog(`output: redirect (${url})`, 'ok'),
      payFailed: ({ message }) => pushLog(`output: payFailed (${message})`, 'error'),
    },
  })

  useImperativeHandle(triggerRef, () => ({
    pay: () => send({ _tag: 'pay', invoice: INVOICE_ID }),
    cancel: () => send('cancel'),
  }))

  const payEvent = { _tag: 'pay', invoice: INVOICE_ID } as const
  const canPay = can(payEvent)
  const canCancel = can('cancel')

  const statusText = match(payment, {
    idle: () => `Pay ${INVOICE_ID}`,
    paying: () => 'Paying...',
    confirming: () => 'Confirming 3DS...',
    redirecting: () => 'Redirecting...',
  })

  return (
    <section
      aria-label="Explicit mini-fsm implementation"
      className="flex flex-col gap-2.5 border border-[var(--line)] bg-[var(--panel-2)] p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold">Explicit FSM (mini-fsm)</span>
        <span
          className="text-[11px] font-semibold"
          style={{ color: charges > 0 ? 'var(--chart-6)' : 'var(--fg-muted)' }}
        >
          charges: {charges}
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={!canPay}
          onClick={() => send(payEvent)}
          className="cursor-pointer border border-[var(--accent)] bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-ink)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {statusText}
        </button>
        <button
          type="button"
          disabled={!canCancel}
          onClick={() => send('cancel')}
          className="cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg)] hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Cancel
        </button>
        <span
          role="status"
          className="border px-1.5 py-0.5 text-[10px] font-semibold"
          style={{
            borderColor:
              payment._tag === 'idle' ? 'var(--line-strong)' : 'var(--chart-6)',
            color: payment._tag === 'idle' ? 'var(--fg-muted)' : 'var(--chart-6)',
          }}
        >
          state: {payment._tag}
        </span>
      </div>

      {/* Tagged union state strip + live JSON */}
      <div className="border border-[var(--line)] bg-[var(--panel)] p-2">
        <div className="mb-1.5 text-[10px] tracking-wide text-[var(--fg-faint)] uppercase">
          Tagged union (4 legal states)
        </div>
        <div className="mb-2 flex flex-wrap gap-1">
          {STATES.map((tag) => {
            const active = payment._tag === tag
            return (
              <span
                key={tag}
                className="border px-1.5 py-0.5 text-[10px]"
                style={{
                  borderColor: active ? 'var(--accent)' : 'var(--line)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--fg)' : 'var(--fg-faint)',
                  fontWeight: active ? 600 : 400,
                }}
              >
                {tag}
              </span>
            )
          })}
        </div>
        <div className="border-t border-[var(--line)] pt-1 text-[11px] text-[var(--fg)]">
          <code>{JSON.stringify(payment)}</code>
        </div>
      </div>

      {/* Step log */}
      <LogList empty="Click Pay or run a scenario above." entries={logs} />
    </section>
  )
}

function FlagRow({
  label,
  value,
  danger,
}: {
  readonly label: string
  readonly value: string
  readonly danger: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[var(--fg-muted)]">{label}</span>
      <span
        className={danger ? 'font-semibold' : undefined}
        style={{
          color: danger
            ? 'var(--chart-4)'
            : value === 'true'
              ? 'var(--chart-2)'
              : 'var(--fg-faint)',
        }}
      >
        {value}
      </span>
    </div>
  )
}

function LogList({
  entries,
  empty,
}: {
  readonly entries: ReadonlyArray<LogEntry>
  readonly empty: string
}) {
  return (
    <div className="flex min-h-[76px] flex-col gap-0.5 border border-[var(--line)] bg-[var(--panel)] p-2 text-[11px]">
      {entries.length === 0 ? (
        <span className="text-[var(--fg-faint)]">{empty}</span>
      ) : (
        entries.map((entry) => (
          <div
            key={entry.id}
            className="truncate"
            style={{ color: toneColor(entry.tone) }}
          >
            {entry.text}
          </div>
        ))
      )}
    </div>
  )
}

export function StateMachineDemo() {
  const [outcome, setOutcome] = useState<NetworkOutcome>('challenged')
  const [latency, setLatency] = useState<LatencyMode>('slow')
  const [resetKey, setResetKey] = useState(0)

  const implicitRef = useRef<{ pay: () => void; cancel: () => void } | null>(null)
  const fsmRef = useRef<{ pay: () => void; cancel: () => void } | null>(null)
  const scheduledTimers = useRef<Array<number>>([])

  const clearScheduled = () => {
    for (const id of scheduledTimers.current) window.clearTimeout(id)
    scheduledTimers.current = []
  }

  useEffect(() => clearScheduled, [])

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      scheduledTimers.current = scheduledTimers.current.filter((item) => item !== id)
      fn()
    }, ms)
    scheduledTimers.current.push(id)
  }

  const resetBoth = () => {
    clearScheduled()
    setResetKey((key) => key + 1)
  }

  const runScenario = (kind: 'double-click' | 'cancel-mid-flight' | 'network-error') => {
    clearScheduled()
    const nextOutcome: NetworkOutcome =
      kind === 'network-error'
        ? 'error'
        : kind === 'cancel-mid-flight'
          ? 'challenged'
          : 'paid'
    setOutcome(nextOutcome)
    setLatency('slow')
    setResetKey((key) => key + 1)

    // Wait one tick for fresh mounted panels before driving both with identical actions.
    schedule(() => {
      implicitRef.current?.pay()
      fsmRef.current?.pay()

      if (kind === 'double-click') {
        schedule(() => {
          implicitRef.current?.pay()
          fsmRef.current?.pay()
        }, 60)
      } else if (kind === 'cancel-mid-flight') {
        schedule(() => {
          implicitRef.current?.cancel()
          fsmRef.current?.cancel()
        }, 180)
      }
    }, 20)
  }

  return (
    <figure className="not-prose my-8 border border-[var(--line-strong)] bg-[var(--panel)] font-mono text-xs text-[var(--fg)]">
      {/* Scenarios + network controls */}
      <div className="flex flex-col gap-2 border-b border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--fg-muted)]">Break both:</span>
            <button
              type="button"
              onClick={() => runScenario('double-click')}
              className="cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg)] hover:border-[var(--accent)]"
            >
              Double-click Pay
            </button>
            <button
              type="button"
              onClick={() => runScenario('cancel-mid-flight')}
              className="cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg)] hover:border-[var(--accent)]"
            >
              Cancel mid-flight
            </button>
            <button
              type="button"
              onClick={() => runScenario('network-error')}
              className="cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg)] hover:border-[var(--accent)]"
            >
              Fail request
            </button>
          </div>

          <button
            type="button"
            onClick={resetBoth}
            className="cursor-pointer border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
          >
            Reset
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-2 text-[11px]">
          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Mock response"
          >
            <span className="mr-1 text-[var(--fg-muted)]">Response:</span>
            {(
              [
                { value: 'paid', label: 'Paid' },
                { value: 'challenged', label: '3DS challenge' },
                { value: 'error', label: '502 error' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={outcome === option.value}
                onClick={() => setOutcome(option.value)}
                className="cursor-pointer border px-2 py-0.5 text-[11px]"
                style={{
                  borderColor: outcome === option.value ? 'var(--accent)' : 'var(--line)',
                  backgroundColor:
                    outcome === option.value ? 'var(--accent-soft)' : 'var(--panel)',
                  color: outcome === option.value ? 'var(--fg)' : 'var(--fg-muted)',
                }}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Network latency"
          >
            <span className="mr-1 text-[var(--fg-muted)]">Latency:</span>
            {(
              [
                { value: 'fast', label: '240 ms' },
                { value: 'slow', label: '850 ms' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={latency === option.value}
                onClick={() => setLatency(option.value)}
                className="cursor-pointer border px-2 py-0.5 text-[11px]"
                style={{
                  borderColor: latency === option.value ? 'var(--accent)' : 'var(--line)',
                  backgroundColor:
                    latency === option.value ? 'var(--accent-soft)' : 'var(--panel)',
                  color: latency === option.value ? 'var(--fg)' : 'var(--fg-muted)',
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-side panels */}
      <div key={resetKey} className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2">
        <ImplicitPaymentPanel
          outcome={outcome}
          latencyMs={LATENCY_MS[latency]}
          triggerRef={implicitRef}
        />
        <ExplicitFsmPanel
          outcome={outcome}
          latencyMs={LATENCY_MS[latency]}
          triggerRef={fsmRef}
        />
      </div>

      <figcaption className="border-t border-[var(--line)] bg-[var(--panel-2)] px-3 py-2 text-xs text-[var(--fg-muted)]">
        Same payment flow, two state models. Run the three failure scenarios above or
        click the controls directly: the flag version double-charges, hangs on rejection,
        and lets late responses reopen confirmation after cancel. The right panel runs{' '}
        <code>@understudy-build/mini-fsm</code> live.
      </figcaption>
    </figure>
  )
}
