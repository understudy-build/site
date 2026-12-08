import { useEffect, useState } from 'react'
import { computePipelineTick } from './optics'

const FRAME_COLORS = [
  'var(--chart-1)',
  'var(--chart-6)',
  'var(--chart-2)',
  'var(--chart-5)',
  'var(--chart-4)',
  'var(--chart-3)',
] as const

function colorForFrame(frame: number): string {
  return FRAME_COLORS[frame % FRAME_COLORS.length]
}

function FrameTag({
  frame,
  label,
}: {
  readonly frame: number | null
  readonly label: string
}) {
  if (frame === null) {
    return <span className="text-[var(--fg-faint)]">idle</span>
  }
  const color = colorForFrame(frame)
  return (
    <span
      className="inline-flex items-center gap-1 border px-1.5 py-0.5 text-[11px] font-semibold"
      style={{ borderColor: color, color }}
    >
      F{frame} {label}
    </span>
  )
}

export function StudioPipelineDemo() {
  const [tick, setTick] = useState(4)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      setTick((current) => (current >= 23 ? 0 : current + 1))
    }, 1100)
    return () => window.clearInterval(timer)
  }, [isPlaying])

  const snap = computePipelineTick(tick)

  return (
    <figure className="not-prose my-8 border border-[var(--line-strong)] bg-[var(--panel)] font-mono text-xs text-[var(--fg)]">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={isPlaying}
            onClick={() => setIsPlaying((prev) => !prev)}
            className="cursor-pointer border border-[var(--accent)] bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-ink)]"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false)
              setTick((current) => current + 1)
            }}
            className="cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg)] hover:border-[var(--accent)]"
          >
            Step tick
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false)
              setTick(0)
            }}
            className="cursor-pointer border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
          >
            Reset
          </button>
        </div>

        <span className="text-[11px] text-[var(--fg-muted)]">
          Tick <strong className="text-[var(--fg)]">{snap.tick}</strong>
        </span>
      </div>

      {/* Side-by-side comparison */}
      <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2">
        {/* Synchronous loop */}
        <div className="flex flex-col gap-2 border border-[var(--line)] bg-[var(--panel-2)] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">Synchronous loop</span>
            <span className="text-[11px] text-[var(--fg-muted)]">
              {snap.naiveCompleted} frames done
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            {(
              [
                { stage: 0, name: 'CPU prep', tag: 'uniforms' },
                { stage: 1, name: 'GPU render', tag: 'RGBA8' },
                { stage: 2, name: 'CPU convert', tag: 'RGBA→YUV' },
                { stage: 3, name: 'Encoder', tag: 'H.264' },
              ] as const
            ).map((lane) => (
              <div
                key={lane.name}
                className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-2"
              >
                <span className="text-[11px] text-[var(--fg-muted)]">{lane.name}</span>
                <div className="flex h-7 items-center border border-[var(--line)] bg-[var(--panel)] px-2">
                  {snap.naiveActiveStage === lane.stage ? (
                    <FrameTag frame={snap.naiveFrame} label={lane.tag} />
                  ) : (
                    <span className="text-[11px] text-[var(--fg-faint)]">waiting</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="m-0 pt-1 text-[11px] text-[var(--fg-muted)]">
            Three units sit idle while one frame finishes end to end.
          </p>
        </div>

        {/* Studio 4-slot ring buffer */}
        <div className="flex flex-col gap-2 border border-[var(--line)] bg-[var(--panel-2)] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">studio (4-slot ring + GPU NV12)</span>
            <span className="text-[11px] text-[var(--chart-6)]">
              {snap.studioCompleted} frames done
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-2">
              <span className="text-[11px] text-[var(--fg-muted)]">CPU prep</span>
              <div className="flex h-7 items-center border border-[var(--line)] bg-[var(--panel)] px-2">
                <FrameTag frame={snap.studioLanes.cpuPrep} label="uniforms" />
              </div>
            </div>
            <div className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-2">
              <span className="text-[11px] text-[var(--fg-muted)]">GPU 4-pass</span>
              <div className="flex h-7 items-center border border-[var(--line)] bg-[var(--panel)] px-2">
                <FrameTag frame={snap.studioLanes.gpuPass} label="scene→NV12" />
              </div>
            </div>
            <div className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-2">
              <span className="text-[11px] text-[var(--fg-muted)]">Map + pipe</span>
              <div className="flex h-7 items-center border border-[var(--line)] bg-[var(--panel)] px-2">
                <FrameTag frame={snap.studioLanes.mapPipe} label="stdin" />
              </div>
            </div>
            <div className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-2">
              <span className="text-[11px] text-[var(--fg-muted)]">VideoToolbox</span>
              <div className="flex h-7 items-center border border-[var(--line)] bg-[var(--panel)] px-2">
                <FrameTag frame={snap.studioLanes.encode} label="H.264 HW" />
              </div>
            </div>
          </div>

          {/* 4 staging ring slots */}
          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {snap.slots.map((slot) => {
              const color = slot.frame !== null ? colorForFrame(slot.frame) : undefined
              return (
                <div
                  key={slot.slot}
                  className="border border-[var(--line)] bg-[var(--panel)] px-1.5 py-1 text-center"
                  style={color ? { borderColor: color } : undefined}
                >
                  <div
                    className="text-[10px] font-semibold"
                    style={color ? { color } : undefined}
                  >
                    Slot {slot.slot}
                  </div>
                  <div className="text-[11px]">
                    {slot.frame !== null ? `F${slot.frame}` : '—'}
                  </div>
                  <div className="text-[10px] text-[var(--fg-muted)]">{slot.stage}</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </figure>
  )
}
