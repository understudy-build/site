import * as Fig from '@understudy-build/figure/react'
import clsx from 'clsx'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'
import {
  buildPlotterScene,
  DEFAULT_ANGLE,
  DEFAULT_PROGRESS,
  VIEW_BOX,
  type PlotterViewAngle,
  type ShadingHand,
} from './plotter'

const SHADING_HANDS: readonly { id: ShadingHand; label: string }[] = [
  { id: 'line', label: 'Line' },
  { id: 'cross', label: 'Cross' },
  { id: 'dot', label: 'Dot' },
  { id: 'contour', label: 'Contour' },
]

const CYCLE_SECONDS = 9

function clampElevation(value: number) {
  return Math.min(1.22, Math.max(0.22, value))
}

interface DragState {
  pointerId: number
  startX: number
  startY: number
  angle: PlotterViewAngle
}

export function PlotterFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const reducedMotion = useReducedMotion()

  const [progress, setProgress] = useState(DEFAULT_PROGRESS)
  const [playback, setPlayback] = useState<'auto' | 'playing' | 'paused'>('auto')
  const [inView, setInView] = useState(false)
  const [angle, setAngle] = useState<PlotterViewAngle>(DEFAULT_ANGLE)
  const [hatch, setHatch] = useState<ShadingHand>('contour')
  const [hidden, setHidden] = useState(false)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<DragState | null>(null)
  const progressRef = useRef(DEFAULT_PROGRESS)

  useEffect(() => {
    const node = containerRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      setInView(Boolean(entry?.isIntersecting))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const playing =
    hydrated &&
    inView &&
    (playback === 'playing' || (playback === 'auto' && !reducedMotion))

  useEffect(() => {
    if (!playing) return
    let active = true
    let controls: ReturnType<typeof animate> | null = null

    const runFrom = (start: number) => {
      const remaining = Math.max(0.01, 1 - start)
      controls = animate(start, 1, {
        duration: remaining * CYCLE_SECONDS,
        ease: 'linear',
        onUpdate: (latest) => {
          progressRef.current = latest
          setProgress(latest)
        },
        onComplete: () => {
          if (!active) return
          progressRef.current = 0
          setProgress(0)
          runFrom(0)
        },
      })
    }

    runFrom(progressRef.current >= 0.995 ? 0 : progressRef.current)
    return () => {
      active = false
      controls?.stop()
    }
  }, [playing])

  const scene = buildPlotterScene({ progress, angle, hatch, hidden })
  const { sample } = scene

  function togglePlayback() {
    setPlayback(playing ? 'paused' : 'playing')
  }

  function scrubTo(next: number) {
    progressRef.current = next
    setPlayback('paused')
    setProgress(next)
  }

  function resetView() {
    setAngle(DEFAULT_ANGLE)
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!hydrated || !event.isPrimary || event.button !== 0) return
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      angle,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    setAngle({
      azimuth: drag.angle.azimuth - dx * 0.0085,
      elevation: clampElevation(drag.angle.elevation + dy * 0.0065),
    })
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!hydrated) return
    if (event.key === 'Escape') {
      event.preventDefault()
      resetView()
      return
    }
    const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft')
    const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp')
    if (!dx && !dy) return
    event.preventDefault()
    setAngle((current) => ({
      azimuth: current.azimuth - dx * 0.12,
      elevation: clampElevation(current.elevation - dy * 0.08),
    }))
  }

  const azimuthDeg = Math.round(((angle.azimuth * 180) / Math.PI) % 360)
  const elevationDeg = Math.round((angle.elevation * 180) / Math.PI)

  return (
    <LiveFigure
      figure={figure}
      caption="A 3D XY pen plotter rendered live in SVG by @understudy-build/figure/space. The pen, gantry, carved carriage, and engraved sheet share one hidden-line pass."
    >
      <div ref={containerRef} className="@container font-mono text-xs">
        <div
          role={hydrated ? 'application' : undefined}
          tabIndex={hydrated ? 0 : undefined}
          aria-label="Interactive 3D pen plotter. Drag or use the arrow keys to orbit. Press Escape to reset."
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onLostPointerCapture={() => {
            dragRef.current = null
          }}
          onKeyDown={onKeyDown}
          className={clsx(
            'touch-none select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px]',
            hydrated && 'cursor-grab active:cursor-grabbing',
          )}
        >
          <Fig.Figure
            viewBox={[...VIEW_BOX]}
            label={`3D XY pen plotter drawing a five-lobed rosette at X ${sample.x.toFixed(1)} mm, Y ${sample.y.toFixed(1)} mm with ${hatch} shading${hidden ? ' and dashed hidden lines' : ''}`}
          >
            <Fig.Mark of={scene.mark} />
          </Fig.Figure>
        </div>

        <div className="border-line bg-panel-2 text-muted flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-3 py-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              X <strong className="text-fg font-semibold">{sample.x.toFixed(1)}</strong>
            </span>
            <span>
              Y <strong className="text-fg font-semibold">{sample.y.toFixed(1)}</strong>
            </span>
            <span>
              Pen{' '}
              <strong
                className={clsx(
                  'font-semibold',
                  sample.penDown ? 'text-accent' : 'text-fg',
                )}
              >
                {sample.penDown ? 'down' : 'up'}
              </strong>
            </span>
            <span className="hidden @[28rem]:inline">
              View{' '}
              <strong className="text-fg font-semibold">
                {azimuthDeg}° / {elevationDeg}°
              </strong>
            </span>
          </div>
          {hydrated && (
            <span className="text-[11px]">Drag to orbit · Arrows to turn</span>
          )}
        </div>

        {hydrated && (
          <div className="border-line flex flex-col gap-2 border-t px-3 py-2.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={playing ? 'Pause plotter' : 'Play plotter'}
                className="border-line-strong bg-panel hover:bg-panel-2 text-fg min-h-8 min-w-16 cursor-pointer border px-2.5 py-1 font-medium"
              >
                {playing ? 'Pause' : 'Play'}
              </button>
              <div className="text-muted flex flex-1 items-center gap-2">
                <input
                  type="range"
                  aria-label="Plot progress"
                  min={0}
                  max={1000}
                  value={Math.round(progress * 1000)}
                  onChange={(event) => scrubTo(event.currentTarget.valueAsNumber / 1000)}
                  className="accent-accent w-0 flex-1 cursor-ew-resize"
                />
                <output className="w-9 text-right tabular-nums">
                  {Math.round(sample.traceFraction * 100)}%
                </output>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Shading hand"
                className="flex flex-wrap items-center gap-1"
              >
                <span className="text-muted mr-1">Shade</span>
                {SHADING_HANDS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={hatch === item.id}
                    onClick={() => setHatch(item.id)}
                    className={clsx(
                      'border-line min-h-7 cursor-pointer border px-2 py-0.5',
                      hatch === item.id
                        ? 'border-accent bg-accent-soft text-accent font-semibold'
                        : 'bg-panel text-muted hover:text-fg',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={hidden}
                  onClick={() => setHidden((current) => !current)}
                  className={clsx(
                    'border-line min-h-7 cursor-pointer border px-2 py-0.5',
                    hidden
                      ? 'border-accent bg-accent-soft text-accent font-semibold'
                      : 'bg-panel text-muted hover:text-fg',
                  )}
                >
                  Hidden lines
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  className="border-line bg-panel text-muted hover:text-fg min-h-7 cursor-pointer border px-2 py-0.5"
                >
                  Reset view
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </LiveFigure>
  )
}
