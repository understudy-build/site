import * as Fig from '@understudy-build/figure/react'
import clsx from 'clsx'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

interface Message {
  from: string
  to: string
  text: string
  reply?: boolean
  note?: string
}

interface Sequence {
  caption: string
  messages: readonly [Message, ...Message[]]
}

const sequences = {
  page: {
    caption: 'Where the page comes from',
    messages: [
      { from: 'Browser', to: 'Backend', text: 'GET /app', note: 'acme.example.com' },
      {
        from: 'Backend',
        to: 'Browser',
        text: 'HTML with the session, starting state and a script tag pointing to the CDN',
        reply: true,
      },
      { from: 'Browser', to: 'CDN', text: 'Load the bundle' },
      { from: 'CDN', to: 'Browser', text: 'Frontend bundle', reply: true },
      { from: 'Browser', to: 'Backend', text: 'API calls to the same origin' },
    ],
  },
  preview: {
    caption: 'Both requests land on the PR build',
    messages: [
      {
        from: 'Preview tab',
        to: "Tab's rule",
        text: 'example.app.3f9c1a.js',
        note: 'On the production CDN',
      },
      { from: "Tab's rule", to: 'PR build', text: 'example.app.js' },
      {
        from: 'PR build',
        to: 'Preview tab',
        text: "The PR's entry bundle",
        note: 'The script tag still points to production.',
        reply: true,
      },
      {
        from: 'Preview tab',
        to: "Tab's rule",
        text: '42.example.app.js',
        note: 'On the production CDN',
      },
      { from: "Tab's rule", to: 'PR build', text: '42.example.app.js' },
      { from: 'PR build', to: 'Preview tab', text: "The PR's chunk 42", reply: true },
    ],
  },
  local: {
    caption: 'From pnpm dev to a dev tab',
    messages: [
      { from: 'You', to: 'pnpm dev', text: 'Run pnpm dev' },
      { from: 'pnpm dev', to: 'pnpm dev', text: 'Start the dev server on a free port' },
      {
        from: 'pnpm dev',
        to: 'Extension',
        text: 'Open the launcher page with the port and app',
      },
      {
        from: 'Extension',
        to: 'Dev tab',
        text: 'Open the hosted app and redirect its bundles to that port',
      },
      {
        from: 'Dev tab',
        to: 'You',
        text: 'The hosted app running your code',
        reply: true,
      },
    ],
  },
} satisfies Record<string, Sequence>

// Match the equal-width participant columns above the drawing.
function x(actor: string, actors: string[]) {
  return (400 * (actors.indexOf(actor) + 0.5)) / actors.length
}

function Exchange({
  message,
  actors,
  selected,
}: {
  message: Message
  actors: string[]
  selected: boolean
}) {
  const reduced = useReducedMotion()
  const start = x(message.from, actors)
  const end = x(message.to, actors)
  const self = start === end
  const from: Fig.Point = [start, self ? 10 : 21]
  const to: Fig.Point = [end, self ? 32 : 21]
  const arrow: Fig.Point = [end + (start < end ? -24 : 24), to[1]]
  const tone = selected ? 'accent' : 'ink'
  const weight = selected ? 2.5 : 1.5
  const route = self ? `M${start} 10 h38 v22 H${arrow[0]}` : `M${start} 21 H${arrow[0]}`
  return (
    <span className="pointer-events-none relative grid items-center" aria-hidden="true">
      <Fig.Figure
        viewBox={[0, 0, 400, 42]}
        label=""
        attrs={{ style: 'position:absolute;height:100%', preserveAspectRatio: 'none' }}
        theme={{ paper: 'transparent' }}
      >
        {actors.map((actor) => (
          <Fig.Guide
            key={actor}
            from={[x(actor, actors), 0]}
            to={[x(actor, actors), 42]}
            dashed
          />
        ))}
      </Fig.Figure>
      <Fig.Figure
        viewBox={[0, 0, 400, 42]}
        label={`${message.from} to ${message.to}`}
        theme={{ paper: 'transparent' }}
      >
        <Fig.Path
          d={route}
          tone={tone}
          strokeWidth={weight}
          attrs={message.reply ? { 'stroke-dasharray': '5 5' } : {}}
        />
        <Fig.Arrow from={arrow} to={to} tone={tone} strokeWidth={weight} />
        <Fig.Point at={from} radius={selected ? 5 : 3.5} tone={tone} />
        {selected && !reduced && (
          <motion.circle
            r={4.5}
            fill="var(--accent)"
            stroke="var(--panel)"
            initial={{ cx: start, cy: from[1] }}
            animate={{
              cx: self ? [start, start + 38, start + 38, end] : [start, end],
              cy: self ? [10, 10, 32, 32] : [21, 21],
              opacity: [1, 1, 0],
            }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
          />
        )}
      </Fig.Figure>
    </span>
  )
}

const row = 'grid @[36rem]:grid-cols-[55%_1fr]'
const button =
  'min-h-11 px-3 enabled:cursor-pointer enabled:hover:bg-accent-soft disabled:text-faint'

export function SequenceFigure({
  scenario,
  figure,
}: {
  scenario: keyof typeof sequences
  figure?: string
}) {
  const { caption, messages }: Sequence = sequences[scenario]
  const actors = Array.from(new Set(messages.flatMap(({ from, to }) => [from, to])))
  const [active, select] = useState(0)
  const current = messages[active]
  const name = useId()
  const hydrated = useHydrated()
  return (
    <LiveFigure figure={figure} caption={caption}>
      <div className="@container text-xs">
        <div className={clsx(row, 'bg-panel-2 border-line border-b')}>
          <div className="grid auto-cols-fr grid-flow-col items-center text-center text-[0.65rem] font-semibold @[22rem]:text-xs">
            {actors.map((actor) => (
              <span key={actor} className="py-3">
                {actor}
              </span>
            ))}
          </div>
          <div className="text-muted hidden px-3 py-3 @[36rem]:block">Message</div>
        </div>
        <ol className="divide-line divide-y">
          {messages.map((message, index) => {
            const selected = hydrated && index === active
            return (
              <li key={index}>
                <label
                  className={clsx(
                    row,
                    'has-focus-visible:outline-fg relative has-focus-visible:outline-2 has-focus-visible:-outline-offset-2',
                    hydrated && 'cursor-pointer',
                    selected ? 'bg-accent-soft' : hydrated && 'hover:bg-panel-2',
                  )}
                >
                  {hydrated && (
                    <input
                      type="radio"
                      name={name}
                      checked={selected}
                      onChange={() => select(index)}
                      className="absolute inset-0 size-full cursor-pointer opacity-0"
                    />
                  )}
                  <Exchange message={message} actors={actors} selected={selected} />
                  <span className="flex items-start gap-3 px-3 pb-3 leading-relaxed @[36rem]:pt-3">
                    <span
                      className={clsx('shrink-0', selected ? 'font-bold' : 'text-muted')}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="sr-only">
                      {message.from} to {message.to}.{' '}
                    </span>
                    <span className="min-w-0 wrap-anywhere">
                      {message.text}
                      {message.note && (
                        <span className="text-muted block">{message.note}</span>
                      )}
                    </span>
                  </span>
                </label>
              </li>
            )
          })}
        </ol>
        <div className="border-line bg-panel-2 grid min-h-11 grid-cols-[auto_1fr_auto] items-center border-t">
          {hydrated ? (
            <>
              <button
                type="button"
                className={button}
                disabled={active === 0}
                onClick={() => select(active - 1)}
              >
                Previous
              </button>
              <output className="py-1 text-center">
                <span className="@[20rem]:hidden">
                  {active + 1} / {messages.length}
                </span>
                <span className="hidden @[20rem]:inline">
                  {current.from} → {current.to}
                </span>
              </output>
              <button
                type="button"
                className={button}
                disabled={active === messages.length - 1}
                onClick={() => select(active + 1)}
              >
                Next
              </button>
            </>
          ) : (
            <span className="text-muted col-span-full text-center">
              Dashed arrows show replies.
            </span>
          )}
        </div>
      </div>
    </LiveFigure>
  )
}
