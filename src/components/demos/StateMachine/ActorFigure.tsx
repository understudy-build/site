import * as Fig from '@understudy-build/figure/react'
import clsx from 'clsx'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { useHydrated } from '~/hooks/useHydrated'
import { LiveFigure } from '~/components/LiveFigure'
import { confirming, redirecting } from './paymentPaths'

const phases = [
  { title: 'Stop old work', detail: 'Stop replaced activities and clear their timers.' },
  { title: 'Commit', detail: 'The actor now holds the new state.' },
  { title: 'slot.save', detail: 'Write the new state to the persistence slot.' },
  { title: 'onStep', detail: 'Report the trigger, previous state and result.' },
  { title: 'Listeners', detail: 'Notify subscribers before dispatching outputs.' },
  { title: 'onOutput', detail: 'Deliver the queued redirect once.' },
  {
    title: 'Start work',
    detail: 'If subscribed, start invoke, run or after (3 s here).',
  },
]

const lanes = [
  {
    title: 'State',
    change: 2,
    before: confirming.state._tag,
    after: redirecting.state._tag,
  },
  {
    title: 'Slot',
    change: 3,
    before: confirming.state._tag,
    after: redirecting.state._tag,
  },
  { title: 'Sent', change: 6, before: '—', after: redirecting.outputs[0]._tag },
]
const y = (step: number) => step * 44 + 22

function Timeline({ step }: { step: number }) {
  const reduced = useReducedMotion()
  const end = y(phases.length)
  return (
    <Fig.Figure
      viewBox={[0, 0, 132, end + 22]}
      theme={{ fontSize: 12 }}
      label="The actor commits redirecting at step 2 and saves it at step 3. It sends the redirect output at step 6, after notifying listeners."
    >
      {lanes.map(({ title, change }, i) => {
        const x = 22 + 44 * i
        return (
          <g key={title}>
            <Fig.Text at={[x, 22]} tone="muted">
              {title}
            </Fig.Text>
            <Fig.Guide from={[x, y(1)]} to={[x, end]} dashed />
            <Fig.Path
              d={`M${x - 8} ${y(1)} V${y(change)} H${x + 8} V${end}`}
              tone="muted"
              strokeWidth={1.5}
            />
            <Fig.Point at={[x, y(change)]} radius={4} tone="accent" />
          </g>
        )
      })}
      <motion.g
        initial={false}
        animate={{ y: y(step) }}
        transition={{ duration: reduced ? 0 : 0.18, ease: 'easeOut' }}
      >
        <Fig.Guide from={[0, 0]} to={[132, 0]} tone="accent" opacity={0.75} />
        {lanes.map(({ title, change }, i) => (
          <Fig.Point
            key={title}
            at={[22 + 44 * i + (step < change ? -8 : 8), 0]}
            radius={5}
            tone="accent"
            open={step < change}
            strokeWidth={2}
          />
        ))}
      </motion.g>
    </Fig.Figure>
  )
}

export function ActorFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const name = useId()
  const [step, seek] = useState(5)
  return (
    <LiveFigure figure={figure} caption="Actor step execution order">
      <div className="@container text-xs">
        <div className="relative mx-auto max-w-[46rem]">
          <div className="pointer-events-none absolute top-0 right-0 w-[8.25rem]">
            <Timeline step={step} />
          </div>
          <div className="text-muted flex h-11 items-center gap-2 pl-2 @[22rem]:pl-4">
            <span>
              {confirming.state._tag}{' '}
              <span className="block @[22rem]:inline">→ {redirecting.state._tag}</span>
            </span>
          </div>
          {phases.map(({ title, detail }, index) => (
            <label
              key={title}
              className={clsx(
                'border-line has-focus-visible:outline-fg relative flex h-11 items-center gap-1 border-t pr-[8.25rem] pl-2 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 @[22rem]:gap-3 @[22rem]:pl-4',
                step === index + 1 && 'bg-accent-soft font-bold',
                hydrated && 'cursor-pointer hover:underline',
              )}
            >
              {hydrated && (
                <input
                  type="radio"
                  name={name}
                  checked={step === index + 1}
                  aria-label={`${index + 1}. ${title}`}
                  aria-description={detail}
                  onChange={() => seek(index + 1)}
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                />
              )}
              <span aria-hidden={hydrated} className="shrink-0 @[35rem]:w-32">
                <span className="text-muted">{index + 1}.</span> {title}
              </span>
              <span
                aria-hidden={hydrated}
                className="text-muted sr-only pr-2 font-normal @[35rem]:not-sr-only"
              >
                {detail}
              </span>
            </label>
          ))}
        </div>
        <output className="border-line bg-panel-2 block border-t px-2 py-3 text-center leading-5">
          <span className="mx-auto grid max-w-md grid-cols-3 text-[0.6875rem] @[22rem]:text-xs">
            {lanes.map(({ title, change, before, after }) => (
              <span key={title}>
                <span className="text-muted block">{title}</span>{' '}
                {step < change ? before : after}{' '}
              </span>
            ))}
          </span>
          <span className="mt-2 block text-balance @[35rem]:sr-only">
            {hydrated
              ? phases[step - 1].detail
              : 'Stop replaced work before committing. After notifying listeners and sending outputs, start invoke, run or after if subscribed.'}
          </span>
        </output>
      </div>
    </LiveFigure>
  )
}
