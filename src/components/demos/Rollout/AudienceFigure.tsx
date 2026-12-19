import * as Fig from '@understudy-build/figure/react'
import clsx from 'clsx'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

const stages = [
  { audience: 'Individual engineers', detail: 'Implement changes and review PRs.' },
  {
    audience: 'Team QA',
    detail:
      'Engineers, the engineering manager, designers and product managers test and refine the work.',
  },
  { audience: 'Alpha', detail: 'Alpha users try the milestone and give feedback.' },
  { audience: 'Beta', detail: 'The team opens the milestone to beta users.' },
]

const center: Fig.Point = [124, 124]
const step = 25

export function AudienceFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const group = useId()
  const [stage, select] = useState(1)
  const members = stages
    .slice(0, stage + 1)
    .map(({ audience }) => audience)
    .join(' + ')

  return (
    <LiveFigure figure={figure} caption="Expand the audience as the work becomes ready">
      <div className="@container text-xs">
        <div className="grid items-center @2xl:grid-cols-[40%_1fr]">
          <div className="mx-auto w-full max-w-[13rem] @2xl:max-w-[19rem]">
            <Fig.Figure
              viewBox={[0, 0, 248, 248]}
              label={`Each stage adds a group to the previous audience. Current access includes ${members}.`}
            >
              {/* Radial ticks use trig, whose last decimal can differ across JS engines. */}
              {hydrated && (
                <Fig.Scale
                  kind="radial"
                  center={center}
                  steps={80}
                  major={10}
                  radius={113}
                  tone="muted"
                  minorLength={2}
                  majorLength={7}
                />
              )}
              <motion.circle
                cx={center[0]}
                cy={center[1]}
                initial={false}
                animate={{ r: (stage + 1) * step }}
                fill="var(--accent-soft)"
                stroke="var(--accent)"
                strokeWidth={2}
                transition={{ duration: reduced ? 0 : 0.32, ease: 'easeInOut' }}
              />
              {stages.map(({ audience }, i) => {
                const radius = (i + 1) * step
                const at = Fig.polar(center, { radius, angle: -Fig.turn / 4 })
                const included = i <= stage
                return (
                  <g key={audience}>
                    <Fig.Point
                      at={center}
                      radius={radius}
                      open
                      fill="none"
                      tone={included ? 'accent' : 'muted'}
                      attrs={{ 'stroke-dasharray': included ? 'none' : '3 4' }}
                    />
                    <Fig.Point
                      at={at}
                      radius={10}
                      open={!included}
                      tone={included ? 'accent' : 'muted'}
                    />
                    <Fig.Text
                      at={at}
                      fill={included ? 'var(--accent-ink)' : 'var(--fg)'}
                      attrs={{ 'font-weight': 600 }}
                    >
                      {i + 1}
                    </Fig.Text>
                  </g>
                )
              })}
              <Fig.Point at={center} />
            </Fig.Figure>
          </div>
          <div className="divide-line border-line divide-y border-t @2xl:border-t-0 @2xl:border-l">
            {stages.map(({ audience, detail }, i) => (
              <label
                key={audience}
                className={clsx(
                  'has-focus-visible:outline-fg relative flex items-center gap-3 px-4 py-3 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2',
                  hydrated && 'hover:bg-panel-2 cursor-pointer',
                  i === stage && 'bg-accent-soft',
                )}
              >
                <span
                  className={clsx(
                    'grid size-5 shrink-0 place-items-center rounded-full',
                    i <= stage
                      ? 'bg-accent text-accent-ink'
                      : 'border-line-strong border',
                  )}
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block font-semibold">{audience}</span>
                  <span className="text-muted">{detail}</span>
                </span>
                {hydrated && (
                  <input
                    type="radio"
                    name={group}
                    aria-label={audience}
                    checked={stage === i}
                    onChange={() => select(i)}
                    className="accent-accent ml-auto size-4 shrink-0 cursor-pointer"
                  />
                )}
              </label>
            ))}
          </div>
        </div>
        <output className="bg-panel-2 border-line block border-t px-4 py-3">
          Access now · {members}
        </output>
      </div>
    </LiveFigure>
  )
}
