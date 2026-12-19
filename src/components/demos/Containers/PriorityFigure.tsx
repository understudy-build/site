import * as Fig from '@understudy-build/figure/react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useHydrated } from '~/hooks/useHydrated'
import { LiveFigure } from '~/components/LiveFigure'

const waiting = [4, 8, 2, 6].map((priority, i) => ({ name: 'ABCD'[i], priority }))
type Order = 'sorted' | 'unsorted'

export function PriorityFigure({ figure, order }: { figure?: string; order: Order }) {
  const [priority, setPriority] = useState(5)
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const incoming = { name: 'E', priority }
  const items = [...waiting]
  if (order === 'sorted') {
    items.sort((a, b) => a.priority - b.priority)
    // The article appends ties at the maximum and uses lowerBound elsewhere.
    const index =
      priority >= items[items.length - 1].priority
        ? items.length
        : items.findIndex((item) => item.priority >= priority)
    items.splice(index, 0, incoming)
  } else {
    items.push(incoming)
  }
  const next = items.reduce((best, item) =>
    item.priority >= best.priority ? item : best,
  )
  const description = items.map((item) => item.name + ' = ' + item.priority).join(', ')
  return (
    <LiveFigure
      figure={figure}
      label={order === 'sorted' ? 'Sorted priority queue' : 'Unsorted priority queue'}
      caption={
        order === 'sorted'
          ? 'Insert E in priority order. The highest priority is always at the end, ready for pop().'
          : 'Append E to the array. To dequeue, scan the array for the highest priority.'
      }
    >
      <div className="mx-auto max-w-lg">
        <Fig.Figure
          viewBox={[0, 0, 420, 210]}
          label={`${description}. Next out: ${next.name}.`}
          theme={{ fontSize: 18 }}
        >
          {[1, 3, 5, 7, 9].map((n) => (
            <Fig.Guide
              key={n}
              from={[18, 158 - n * 12]}
              to={[402, 158 - n * 12]}
              dashed
            />
          ))}
          <Fig.Path d="M18 158H402" />
          {items.map(({ name, priority }, i) => {
            const height = priority * 12
            const highlight = name === 'E'
            return (
              <motion.g
                key={name}
                initial={false}
                animate={{ x: 58 + 76 * i }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              >
                <Fig.Path
                  d={`M-27 158v-${height}h54v${height}Z`}
                  fill={highlight ? 'var(--accent-soft)' : 'var(--panel)'}
                  tone={highlight ? 'accent' : 'ink'}
                  strokeWidth={highlight ? 2 : 1.2}
                />
                <Fig.Text at={[0, 140 - height]}>{priority}</Fig.Text>
                <Fig.Text at={[0, 181]} attrs={{ 'font-weight': highlight ? 800 : 400 }}>
                  {name}
                </Fig.Text>
                {next.name === name && (
                  <Fig.Path
                    d={`M-7 ${114 - height}h14l-7 9Z`}
                    fill="var(--fg)"
                    stroke="none"
                  />
                )}
              </motion.g>
            )
          })}
        </Fig.Figure>
      </div>
      <div className="border-line bg-panel-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 border-t px-3 py-2 text-xs">
        <label className="flex items-center gap-3">
          E priority {priority}
          <input
            type="range"
            min="1"
            max="9"
            value={priority}
            disabled={!hydrated}
            className="accent-accent h-10 w-24 cursor-pointer"
            onChange={(event) => setPriority(event.currentTarget.valueAsNumber)}
          />
        </label>
        <output>
          Next out: {next.name} (priority {next.priority})
        </output>
      </div>
    </LiveFigure>
  )
}
