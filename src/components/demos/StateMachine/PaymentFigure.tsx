import * as Fig from '@understudy-build/figure/react'
import clsx from 'clsx'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'
import { paymentMachine } from './paymentMachine'
import { branches } from './paymentPaths'

const initial = paymentMachine.initial._tag
const labels = [initial, ...branches.map(({ entry }) => entry.state._tag)]
const y = (index: number) => 30 + index * 96

function Lifecycle({ depth }: { depth: number }) {
  const reduced = useReducedMotion()
  const bottom = y(depth)
  const route = `M26 30 V${bottom} H340 V30 H100`

  return (
    <Fig.Figure
      viewBox={[0, 0, 360, 348]}
      theme={{ fontSize: 17 }}
      label="Start at idle. Pay enters paying. A challenge enters confirming. From either state, paid emits paid, failure emits payFailed, and cancel emits nothing. All three return to idle. A redirect from confirming emits redirect and enters redirecting for three seconds before returning to idle."
    >
      <Fig.Guide from={[26, 30]} to={[26, 318]} opacity={1} tone="muted" />
      <Fig.Path d="M340 318 V30 H100" tone="muted" />
      {branches.map(({ trigger }, i) => (
        <g key={trigger}>
          <Fig.Guide
            from={[26, y(i + 1)]}
            to={[340, y(i + 1)]}
            tone="muted"
            opacity={0.75}
          />
          <Fig.Arrow
            from={[26, y(i) + 16]}
            to={[26, y(i + 1) - 19]}
            tone={i < depth ? 'accent' : 'muted'}
            strokeWidth={1.6}
          />
          <Fig.Text
            at={[54, y(i) + 39]}
            attrs={{ 'text-anchor': 'start', 'font-size': 16 }}
            tone="muted"
          >
            {trigger}
          </Fig.Text>
          <Fig.Point
            at={[340, y(i + 1)]}
            radius={3}
            tone={i + 1 === depth ? 'accent' : 'muted'}
          />
        </g>
      ))}
      <AnimatePresence initial={false}>
        <motion.path
          d={route}
          key={depth}
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: reduced ? 0 : 0.48, ease: 'easeInOut' }}
          strokeWidth={2.5}
          stroke="var(--accent)"
        />
      </AnimatePresence>
      <Fig.Arrow from={[126, 30]} to={[100, 30]} tone="accent" strokeWidth={2.25} />
      {labels.map((state, i) => (
        <g key={state}>
          <Fig.Point
            at={[26, y(i)]}
            radius={14}
            open
            tone={i <= depth ? 'accent' : 'muted'}
            strokeWidth={1.8}
          />
          {i <= depth && <Fig.Point at={[26, y(i)]} radius={7} tone="accent" />}
          <Fig.Text
            at={[54, y(i)]}
            attrs={{
              'text-anchor': 'start',
              'font-weight': 600,
              'paint-order': 'stroke',
            }}
            stroke="var(--panel)"
            strokeWidth={8}
          >
            {state}
          </Fig.Text>
        </g>
      ))}
    </Fig.Figure>
  )
}

export function PaymentFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const name = useId()
  const [selected, select] = useState(branches[2].exits[0])
  const depth = branches.findIndex(({ exits }) => exits.includes(selected)) + 1
  const steps = [...branches.slice(0, depth).map(({ entry }) => entry), selected.step]
  const states = [initial, ...steps.map(({ state }) => state._tag)]
  const outputs = steps.flatMap((step) => step.outputs.map((output) => output._tag))
  return (
    <LiveFigure figure={figure} caption="Payment machine lifecycle">
      <div className="mx-auto max-w-[28rem] py-3">
        <div className="@container relative">
          <Lifecycle depth={depth} />
          {branches.map(({ entry, exits }, i) => (
            <div
              key={entry.state._tag}
              className="absolute left-[42%] flex h-[10%] w-1/2 -translate-y-1/2 text-[clamp(0.65rem,3.8cqw,0.875rem)]"
              style={{ top: `${((y(i + 1) - 26) * 100) / 348}%` }}
            >
              {exits.map((exit) => (
                <label
                  key={exit.label}
                  className={clsx(
                    'has-focus-visible:outline-fg relative grid grow place-items-center has-focus-visible:outline-2 has-focus-visible:-outline-offset-2',
                    hydrated &&
                      'border-line-strong cursor-pointer border border-r-0 last:border-r hover:underline',
                    selected === exit && 'bg-accent text-accent-ink font-bold',
                  )}
                >
                  {hydrated && (
                    <input
                      type="radio"
                      name={name}
                      aria-label={`${entry.state._tag}, ${exit.label}`}
                      checked={selected === exit}
                      className="absolute inset-0 size-full cursor-pointer opacity-0"
                      onChange={() => select(exit)}
                    />
                  )}
                  <span aria-hidden={hydrated}>{exit.label}</span>
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>
      <output className="border-line bg-panel-2 block border-t px-3 py-3 text-center text-xs leading-5 text-balance">
        {states.join(' → ')}
        <span className="text-muted block">
          {outputs.length ? `Output · ${outputs.join(', ')}` : 'No output'}
        </span>
      </output>
    </LiveFigure>
  )
}
