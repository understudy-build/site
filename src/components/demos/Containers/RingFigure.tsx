import * as Fig from '@understudy-build/figure/react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useHydrated } from '~/hooks/useHydrated'
import { LiveFigure } from '~/components/LiveFigure'

const capacity = 8
const start = { read: 5, count: 5 }
const center: Fig.Point = [210, 134]
const button =
  'border-line-strong hover:enabled:border-accent bg-panel min-h-10 border px-2 enabled:cursor-pointer disabled:opacity-50'

// Rotate one sector in SVG. Serializing trigonometric coordinates into paths
// can give different last digits on the server and during hydration.
const ticks = Array.from({ length: 8 }, (_, i) => (
  <Fig.Path
    key={i}
    d={i === 0 ? 'M0 -116v-10' : 'M0 -116v-3'}
    tone="muted"
    attrs={{ transform: `rotate(${(i * 45) / 8})` }}
  />
))

export function RingFigure({ figure }: { figure?: string }) {
  const [{ read, count }, set] = useState(start)
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const write = (read + count) % capacity
  const full = count === capacity
  const status =
    count === 0
      ? `Empty. Write to ${write}.`
      : full
        ? `Full. Read from ${read}.`
        : `Read from ${read}. Write to ${write}.`
  return (
    <LiveFigure
      figure={figure}
      label="Circular queue"
      caption="Eight slots share two moving indices. After slot 7, each index wraps back to 0."
    >
      <div className="mx-auto max-w-md">
        <Fig.Figure
          viewBox={[0, 0, 420, 268]}
          label={`${count} of 8 slots in use. ${status}`}
          theme={{ fontSize: 19 }}
        >
          <Fig.Guide from={[0, 134]} to={[420, 134]} dashed />
          <Fig.Guide from={[210, 0]} to={[210, 268]} dashed />
          <Fig.Point at={center} radius={90} open fill="none" tone="muted" />
          <Fig.Point at={center} radius={52} open />
          <Fig.Text at={center} attrs={{ 'font-size': 22 }}>
            {count} / 8
          </Fig.Text>
          {Array.from({ length: capacity }, (_, slot) => {
            const used = (slot - read + capacity) % capacity < count
            const angle = (slot * 360) / capacity
            return (
              <g key={slot} transform={`translate(210 134) rotate(${angle})`}>
                {ticks}
                {slot === read && count > 0 && (
                  <Fig.Arrow from={[0, -52]} to={[0, -65]} strokeWidth={2} />
                )}
                {slot === write && !full && (
                  <Fig.Arrow
                    from={[0, -128]}
                    to={[0, -114]}
                    strokeWidth={2.5}
                    tone="accent"
                  />
                )}
                <g transform={`translate(0 -90) rotate(${-angle})`}>
                  <Fig.Point at={[0, 0]} radius={23} open />
                  <motion.circle
                    r={21}
                    fill="var(--accent)"
                    stroke="none"
                    initial={false}
                    animate={{ opacity: used ? 1 : 0 }}
                    transition={{ duration: reduced ? 0 : 0.18 }}
                  />
                  <Fig.Text at={[0, 0]} fill={used ? 'var(--accent-ink)' : 'var(--fg)'}>
                    {slot}
                  </Fig.Text>
                </g>
              </g>
            )
          })}
        </Fig.Figure>
      </div>
      <output className="block pb-3 text-center text-xs">{status}</output>
      {hydrated && (
        <div className="border-line bg-panel-2 flex flex-wrap justify-center gap-1 border-t p-2 text-xs">
          <button
            type="button"
            className={button}
            disabled={full}
            onClick={() => set({ read, count: count + 1 })}
          >
            Enqueue
          </button>
          <button
            type="button"
            className={button}
            disabled={!count}
            onClick={() => set({ read: (read + 1) % capacity, count: count - 1 })}
          >
            Dequeue
          </button>
          <button type="button" className={button} onClick={() => set(start)}>
            Reset
          </button>
        </div>
      )}
    </LiveFigure>
  )
}
