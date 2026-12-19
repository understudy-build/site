import * as Fig from '@understudy-build/figure/react'
import clsx from 'clsx'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

function Contact({ on, y }: { on: boolean; y: number }) {
  const reduced = useReducedMotion()
  const tone = on ? 'accent' : 'muted'
  return (
    <g transform={`translate(0 ${y})`}>
      <Fig.Path d="M142 0H161" strokeWidth={2} />
      <motion.line
        x1={161}
        y1={0}
        initial={false}
        animate={{ x2: on ? 199 : 191, y2: on ? 0 : -22 }}
        stroke={on ? 'var(--accent)' : 'var(--fg)'}
        strokeWidth={2.5}
        transition={{ duration: reduced ? 0 : 0.18 }}
      />
      <Fig.Point at={[161, 0]} radius={4} />
      <Fig.Point at={[199, 0]} radius={4} tone={tone} open={!on} strokeWidth={2} />
    </g>
  )
}

export function FlagsFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const [baseline, setBaseline] = useState(true)
  const [milestone, setMilestone] = useState(false)
  const enabled = baseline && milestone
  const tone = enabled ? 'accent' : 'muted'
  const result = enabled
    ? 'Milestone enabled. Both flags are on.'
    : !baseline && !milestone
      ? 'Milestone disabled. Both flags are off.'
      : `Milestone disabled. The ${baseline ? 'milestone' : 'baseline'} flag is off.`

  return (
    <LiveFigure figure={figure} caption="Both flags must be enabled">
      <div className="@container relative mx-auto max-w-xl">
        <Fig.Figure
          viewBox={[0, 0, 440, 200]}
          label={`The baseline flag is ${baseline ? 'on' : 'off'} and the milestone flag is ${milestone ? 'on' : 'off'}. The AND gate enables the milestone only when both are on.`}
          theme={{ fontSize: 18 }}
        >
          <Fig.Path
            d="M199 55 H214 Q224 55 224 65 V72 Q224 82 234 82 H250"
            tone={baseline ? 'accent' : 'muted'}
            strokeWidth={2}
          />
          <Fig.Path
            d="M199 145 H214 Q224 145 224 135 V128 Q224 118 234 118 H250"
            tone={milestone ? 'accent' : 'muted'}
            strokeWidth={2}
          />
          <Contact y={55} on={baseline} />
          <Contact y={145} on={milestone} />
          <Fig.Path
            d="M250 64 H283 A36 36 0 0 1 283 136 H250 Z"
            fill={enabled ? 'var(--accent-soft)' : 'none'}
            strokeWidth={2}
          />
          <Fig.Text at={[282, 100]}>AND</Fig.Text>
          <Fig.Path d="M319 100 H366" tone={tone} strokeWidth={2} />
          <Fig.Point at={[387, 100]} radius={21} open tone={tone} strokeWidth={2} />
          <Fig.Point at={[387, 100]} radius={14} tone={tone} open={!enabled} />
          <Fig.Text at={[387, 148]}>{enabled ? '2.0' : '1.0'}</Fig.Text>
        </Fig.Figure>
        {[
          { name: 'Baseline', checked: baseline, set: setBaseline },
          { name: 'Milestone', checked: milestone, set: setMilestone },
        ].map(({ name, checked, set }, i) => (
          <label
            key={name}
            className={clsx(
              'has-focus-visible:outline-accent absolute left-[2%] flex min-h-11 w-[28%] -translate-y-1/2 flex-col items-center justify-center border py-1 text-[0.6875rem] leading-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 @xs:text-xs',
              checked ? 'bg-accent-soft border-accent' : 'border-line-strong bg-panel-2',
              hydrated && 'hover:border-accent cursor-pointer',
              i === 0 ? 'top-[27.5%]' : 'top-[72.5%]',
            )}
          >
            {hydrated && (
              <input
                type="checkbox"
                role="switch"
                aria-label={`${name} flag`}
                checked={checked}
                onChange={(event) => set(event.currentTarget.checked)}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
              />
            )}
            {name}
            <span className="flex items-center gap-1 font-bold">
              {hydrated && (
                <span
                  className={clsx(
                    'flex h-3 w-5 items-center rounded-full p-0.5',
                    checked ? 'bg-accent justify-end' : 'bg-muted justify-start',
                  )}
                >
                  <span className="bg-panel size-2 rounded-full" />
                </span>
              )}
              {checked ? 'On' : 'Off'}
            </span>
          </label>
        ))}
      </div>
      <output className="bg-panel-2 border-line block border-t px-4 py-3 text-center text-xs">
        {result}
      </output>
    </LiveFigure>
  )
}
