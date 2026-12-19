import * as Fig from '@understudy-build/figure/react'
import { frame, cancelFrame, useInView, useReducedMotion } from 'motion/react'
import { memo, useEffect, useRef, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'
import { Defects } from './Defects'
import { narrow, wide } from './delivery'
import { arrivalSeconds, direct, eras, tickSeconds } from './flow'

const last = eras.length - 1
const Drawing = memo(function Drawing({ progress }: { progress: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setCompact(entry.contentRect.width < 540),
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  const { marks, shipped, waiting, arrived, backlog } = compact
    ? narrow(progress)
    : wide(progress)
  return (
    <div
      ref={ref}
      className="[--delivered:#12775f] [--queued:var(--accent)] dark:[--delivered:#75d8b8] dark:[--queued:#b19bff]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-4 @[32rem]:px-6 @[32rem]:pt-6">
        <span className="text-muted tracking-wider uppercase">{arrived} ideas in</span>
        <div className="flex gap-4 font-semibold tabular-nums @[32rem]:text-sm">
          <span className="text-[var(--queued)]">{waiting} waiting</span>
          <span className="text-[var(--delivered)]">{shipped} shipped</span>
        </div>
      </div>
      <p className="text-muted px-3 pt-2 leading-relaxed @[32rem]:px-6">
        One idea arrives every {arrivalSeconds} seconds. Purple cubes are waiting.
      </p>
      <Fig.Figure
        viewBox={compact ? [8, -4, 530, 372] : [0, -26, 775, 391]}
        label={`${arrived} ideas in. ${backlog || 'No queue'}. ${shipped} shipped.`}
        theme={{ weight: compact ? 1.6 : 1.2 }}
      >
        {marks.map((mark, i) => (
          <Fig.Mark key={i} of={mark} />
        ))}
      </Fig.Figure>
    </div>
  )
})

export function BottleneckFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { amount: 0.4 })
  const reduced = useReducedMotion()
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(!reduced)
  const index = eras.findLastIndex((era) => time >= era.tick)
  const era = eras[index]

  useEffect(() => {
    if (!playing || !visible) return
    let previous = performance.now()
    const advance = ({ timestamp }: { timestamp: number }) => {
      const elapsed = (timestamp - previous) / (tickSeconds * 1000)
      previous = timestamp
      setTime((current) => current + elapsed)
    }
    frame.update(advance, true)
    return () => cancelFrame(advance)
  }, [playing, visible])

  function scrub(next: number) {
    setPlaying(false)
    setTime(next)
  }

  return (
    <LiveFigure figure={figure} caption="The moving bottleneck">
      <div ref={ref} className="@container text-xs">
        <Drawing progress={time} />
        {hydrated ? (
          <>
            <div className="border-line bg-panel-2 flex items-center gap-3 border-y px-3 @[32rem]:px-5">
              <button
                type="button"
                onClick={() => setPlaying(!playing)}
                className="hover:text-accent flex min-h-11 w-[5rem] cursor-pointer items-center gap-2 font-semibold"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={playing ? 'M1 1h3v10H1zM8 1h3v10H8z' : 'M2 0L12 6L2 12Z'} />
                </svg>
                {playing ? 'Pause' : 'Play'}
              </button>
              <div className="relative min-w-0 flex-1">
                <div
                  aria-hidden="true"
                  className="text-muted pointer-events-none absolute inset-x-2 bottom-1 h-1 opacity-70"
                  style={{
                    background:
                      'repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 9px)',
                  }}
                />
                <input
                  type="range"
                  min={0}
                  max={direct}
                  step={0.01}
                  value={Math.min(time, direct)}
                  aria-label="Era"
                  aria-valuetext={era.name + ' · ' + era.date}
                  onPointerDown={() => setPlaying(false)}
                  onChange={(event) => scrub(event.currentTarget.valueAsNumber)}
                  onKeyDown={(event) => {
                    if (
                      !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(
                        event.key,
                      )
                    )
                      return
                    event.preventDefault()
                    const direction =
                      event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 1
                    scrub(eras[Math.max(0, Math.min(last, index + direction))].focus)
                  }}
                  className="accent-accent block h-9 w-full cursor-ew-resize"
                />
              </div>
              <button
                type="button"
                className="hover:text-accent min-h-11 cursor-pointer font-semibold"
                onClick={() => {
                  setTime(0)
                  setPlaying(true)
                }}
              >
                Replay
              </button>
            </div>
            <div className="grid grid-cols-4">
              {eras.map(({ name, date }, i) => (
                <button
                  type="button"
                  key={name}
                  onClick={() => setTime(eras[i].focus)}
                  aria-label={name}
                  aria-pressed={i === index}
                  className="hover:text-accent aria-pressed:text-accent aria-pressed:border-accent min-h-11 cursor-pointer border-b-2 border-transparent py-2 font-semibold"
                >
                  {name}
                  <span className="text-muted mt-1 hidden font-normal @[32rem]:block">
                    {date}
                  </span>
                </button>
              ))}
            </div>
            <div
              role="status"
              aria-atomic="true"
              className="border-line border-t px-3 py-3 leading-relaxed @[32rem]:px-5 @[32rem]:text-sm"
            >
              <Defects era={era} />
              <span className="text-muted mb-1 block @[32rem]:sr-only">{era.date}</span>
              {era.summary}
            </div>
          </>
        ) : (
          <ol className="border-line border-t p-4 leading-relaxed">
            {eras.map(({ name, date, summary, defects }) => (
              <li key={name} className="my-1">
                <strong>{name}</strong> ({date}) · {summary} In this example,{' '}
                {defects.defective}% of changes have defects. CI catches{' '}
                {defects.catchRate}% of those defects. {defects.missed}% of all changes
                slip through with a defect.
              </li>
            ))}
          </ol>
        )}
      </div>
    </LiveFigure>
  )
}
