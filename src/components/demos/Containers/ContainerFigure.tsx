import * as Fig from '@understudy-build/figure/react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useReducer, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

const methods = {
  stack: { insert: 'push', remove: 'pop', order: 'Bottom to top' },
  queue: { insert: 'enqueue', remove: 'dequeue', order: 'Back to front' },
}

type Kind = keyof typeof methods

type State = {
  stack: number[]
  queue: number[]
  next: number
  last:
    | { action: 'start' | 'insert' }
    | { action: 'remove'; stack: number | null; queue: number | null }
}

const start: State = {
  stack: [1, 2, 3],
  queue: [3, 2, 1],
  next: 4,
  last: { action: 'start' },
}

// Both receive every operation, even when only one drawing is visible.
function step(state: State, action: 'insert' | 'remove' | 'reset'): State {
  const { stack, queue, next } = state
  switch (action) {
    case 'reset':
      return start
    case 'insert':
      return {
        stack: [...stack, next],
        queue: [next, ...queue],
        next: next + 1,
        last: { action },
      }
    case 'remove':
      return {
        stack: stack.slice(0, -1),
        queue: queue.slice(0, -1),
        next,
        last: { action, stack: stack.at(-1) ?? null, queue: queue.at(-1) ?? null },
      }
  }
}

function Block({ kind, value, first }: { kind: Kind; value: number; first: boolean }) {
  const width = kind === 'stack' ? 126 : 46
  const height = kind === 'stack' ? 27 : 46
  const color = first ? 'var(--accent)' : 'var(--fg-muted)'
  return (
    <g
      transform={`translate(${-width / 2} ${-height / 2})`}
      stroke={color}
      strokeWidth={1.3}
    >
      <path d={`M0 0l16 -10h${width}l-16 10Z`} fill="var(--panel-2)" />
      <path d={`M${width} 0l16 -10v${height}l-16 10Z`} fill={color} fillOpacity={0.24} />
      <rect
        width={width}
        height={height}
        fill={first ? 'var(--accent)' : 'var(--panel)'}
      />
      <Fig.Text
        at={[width / 2, height / 2]}
        fill={first ? 'var(--accent-ink)' : 'var(--fg)'}
        attrs={{ 'font-size': 18, 'font-weight': 600 }}
      >
        {value}
      </Fig.Text>
    </g>
  )
}

const pitch = 36
const bottom = 197
const center = 210

function Guides({ kind, length }: { kind: Kind; length: number }) {
  const span = (length - 1) * pitch
  if (length === 0) return <Fig.Text at={[210, 120]}>Empty {kind}</Fig.Text>
  if (kind === 'stack') {
    const top = bottom - span
    return (
      <>
        {[135, 285].map((x) => (
          <Fig.Guide key={x} from={[x, 14]} to={[x, 226]} dashed />
        ))}
        <Fig.Arrow from={[79, top]} to={[130, top]} tone="accent" />
        <Fig.Text at={[52, top]}>Top</Fig.Text>
        <Fig.Arrow from={[333, 191]} to={[292, 191]} />
        <Fig.Text at={[371, 191]}>Bottom</Fig.Text>
      </>
    )
  }
  const back = center - span
  const front = center + span
  return (
    <>
      {[85, 155].map((y) => (
        <Fig.Guide key={y} from={[12, y]} to={[408, y]} dashed />
      ))}
      {length > 1 && (
        <>
          <Fig.Text at={[back, 31]}>Back</Fig.Text>
          <Fig.Arrow from={[back, 47]} to={[back, 83]} />
        </>
      )}
      <Fig.Text at={[front, 31]}>{length === 1 ? 'Back and front' : 'Front'}</Fig.Text>
      <Fig.Arrow from={[front, 47]} to={[front, 83]} tone="accent" />
      {Array.from({ length }, (_, i) => (
        <Fig.Text key={i} at={[back + i * pitch * 2, 177]} tone="muted">
          [{i}]
        </Fig.Text>
      ))}
      <Fig.Text at={[center, 213]} tone="muted">
        Array index
      </Fig.Text>
    </>
  )
}

function Drawing({ kind, state }: { kind: Kind; state: State }) {
  const reduced = useReducedMotion()
  const items = state[kind]
  const { last, next } = state
  const { insert, remove, order } = methods[kind]
  const result =
    last.action === 'remove'
      ? `${remove}() → ${last[kind]}`
      : last.action === 'insert'
        ? `${insert}(${next - 1})`
        : 'Inserted 1, 2, 3'
  const peek = items.at(-1) ?? (kind === 'stack' ? 'undefined' : 'null')
  const vertical = kind === 'stack'

  return (
    <div className="min-w-0 flex-1">
      <div className="text-muted flex items-center justify-between px-4 pt-3">
        <span className="text-fg font-semibold capitalize">{kind}</span>
        <span>peek() → {peek}</span>
      </div>
      <div className="mx-auto max-w-[30rem]">
        <Fig.Figure
          viewBox={[0, 0, 420, 240]}
          label={
            items.length ? `${kind}. ${order}: ${items.join(', ')}.` : `Empty ${kind}`
          }
          attrs={{ 'font-size': 16 }}
        >
          <Guides kind={kind} length={items.length} />
          <g transform="translate(202 0)">
            <AnimatePresence initial={false}>
              {items.map((value, i) => {
                const offset = i - (items.length - 1) / 2
                const x = vertical ? 0 : offset * pitch * 2
                const y = vertical ? bottom - i * pitch : 125
                return (
                  <motion.g
                    key={value}
                    initial={
                      reduced
                        ? false
                        : {
                            x: vertical ? 0 : x - 72,
                            y: vertical ? y - 50 : y,
                            opacity: 0,
                          }
                    }
                    animate={{ x, y, opacity: 1 }}
                    exit={{
                      x: vertical ? 0 : x + 72,
                      y: vertical ? y - 50 : y,
                      opacity: 0,
                    }}
                    transition={{ duration: reduced ? 0 : 0.26, ease: 'easeOut' }}
                  >
                    <Block kind={kind} value={value} first={value === peek} />
                  </motion.g>
                )
              })}
            </AnimatePresence>
          </g>
        </Fig.Figure>
      </div>
      <output className="block px-4 pb-3 text-center">
        <span className="sr-only">{kind}: </span>
        {result}
      </output>
    </div>
  )
}

const button =
  'bg-panel border-line-strong hover:enabled:border-accent min-h-10 cursor-pointer border px-1.5 @xs:px-3 disabled:cursor-default disabled:opacity-50'

export function ContainerFigure({ kind, figure }: { kind: Kind; figure?: string }) {
  const [state, dispatch] = useReducer(step, start)
  const [compare, setCompare] = useState(false)
  const hydrated = useHydrated()
  const other = kind === 'stack' ? 'queue' : 'stack'
  const { insert, remove } = methods[kind]
  const full = state.stack.length >= 5
  return (
    <LiveFigure
      figure={figure}
      label={kind === 'stack' ? 'Stack operations' : 'Queue operations'}
      caption={
        kind === 'stack'
          ? 'The last item pushed sits on top. Pop removes it first.'
          : 'Items enter at the back. Dequeue removes the oldest item at the front.'
      }
    >
      <div className="@container text-xs">
        <div className="divide-line flex flex-col divide-y @xl:flex-row @xl:divide-x @xl:divide-y-0">
          <Drawing kind={kind} state={state} />
          {compare && <Drawing kind={other} state={state} />}
        </div>
        {hydrated && (
          <div className="border-line bg-panel-2 flex flex-wrap items-center justify-center gap-1 border-t p-2 @xs:gap-2 @xs:p-3">
            <button
              type="button"
              className={button}
              onClick={() => dispatch('insert')}
              disabled={full}
            >
              {compare ? `Insert ${state.next}` : `${insert}(${state.next})`}
            </button>
            <button type="button" className={button} onClick={() => dispatch('remove')}>
              {compare ? 'Remove' : `${remove}()`}
            </button>
            <button type="button" className={button} onClick={() => dispatch('reset')}>
              Reset
            </button>
            <label className="flex min-h-10 cursor-pointer items-center gap-2 @xl:ml-auto">
              <input
                type="checkbox"
                className="accent-accent size-4"
                checked={compare}
                onChange={(event) => setCompare(event.currentTarget.checked)}
              />
              Compare with {other}
            </label>
            {full && (
              <span className="text-muted w-full text-center">
                The diagram fits five items. Remove one to add another.
              </span>
            )}
          </div>
        )}
      </div>
    </LiveFigure>
  )
}
