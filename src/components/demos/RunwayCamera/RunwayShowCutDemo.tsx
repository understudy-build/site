import { useEffect, useMemo, useState } from 'react'
import { segmentShowBySimilarity } from './camera'
import { HUMAN_SHOW_SEGMENTS, SHOW_DEMO_META, SHOW_FRAMES } from './runwayData'
import { indexFromSvgClick, spriteTileStyle } from './view'

const { cols, rows, spriteUrl, credit, sourceUrl } = SHOW_DEMO_META
const TOTAL_SECONDS = SHOW_FRAMES.length

const KIND_COLOR = {
  look: 'var(--chart-1)',
  angle: 'var(--chart-2)',
  broll: 'var(--chart-4)',
} as const

export function RunwayShowCutDemo() {
  const [second, setSecond] = useState(6)
  const [isPlaying, setIsPlaying] = useState(false)
  const [threshold, setThreshold] = useState(0.78)

  useEffect(() => {
    if (!isPlaying) return
    const interval = window.setInterval(() => {
      setSecond((current) => (current + 1) % TOTAL_SECONDS)
    }, 650)
    return () => window.clearInterval(interval)
  }, [isPlaying])

  const similarities = useMemo(() => SHOW_FRAMES.map((frame) => frame.similarity), [])

  const autoSegments = useMemo(
    () => segmentShowBySimilarity(similarities, { threshold, minFrames: 2, fps: 1 }),
    [similarities, threshold],
  )

  const cutIndices = useMemo(() => {
    const cuts = new Set<number>()
    for (let i = 1; i < SHOW_FRAMES.length; i++) {
      const sim = SHOW_FRAMES[i].similarity
      if (sim !== null && sim < threshold) {
        cuts.add(i)
      }
    }
    return cuts
  }, [threshold])

  const current = SHOW_FRAMES[second]
  const zeroPeopleFrames = useMemo(
    () => SHOW_FRAMES.filter((frame) => frame.peopleCount === 0).length,
    [],
  )

  // Similarity sparkline geometry
  const chartW = 580
  const chartH = 112
  const padL = 32
  const padR = 8
  const padT = 10
  const padB = 20
  const plotW = chartW - padL - padR
  const plotH = chartH - padT - padB
  const simMin = 0.45
  const simMax = 1.0

  const xForSecond = (sec: number) => padL + (sec / (TOTAL_SECONDS - 1)) * plotW
  const yForSim = (val: number) => {
    const clamped = Math.min(Math.max(val, simMin), simMax)
    return padT + (1 - (clamped - simMin) / (simMax - simMin)) * plotH
  }

  const simPathD = SHOW_FRAMES.slice(1)
    .map(
      (frame, idx) =>
        `${idx === 0 ? 'M' : 'L'}${xForSecond(frame.second).toFixed(1)},${yForSim(frame.similarity ?? 1).toFixed(1)}`,
    )
    .join(' ')

  return (
    <figure className="not-prose my-8 border border-[var(--line-strong)] bg-[var(--panel)] font-mono text-xs text-[var(--fg)]">
      {/* Threshold & playback controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="w-14 cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] font-semibold text-[var(--fg)]"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <label className="flex items-center gap-2 text-[11px] text-[var(--fg-muted)]">
            <span>Cut below {threshold.toFixed(2)}</span>
            <input
              type="range"
              aria-label="CLIP cosine similarity cut threshold"
              min={0.55}
              max={0.95}
              step={0.01}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              className="w-28 accent-[var(--accent)] sm:w-36"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setThreshold(0.75)}
            className="cursor-pointer border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
          >
            0.75 (cuts)
          </button>
          <button
            type="button"
            onClick={() => setThreshold(0.9)}
            className="cursor-pointer border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
          >
            0.90 (dedupe)
          </button>
        </div>
      </div>

      {/* Frame preview + diagnostics */}
      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="relative aspect-[16/9] w-full overflow-hidden border border-[var(--line)] bg-black">
          <div
            className="h-full w-full"
            style={spriteTileStyle(second, { spriteUrl, cols, rows })}
            aria-hidden="true"
          />
          <div className="absolute top-2 left-2 bg-black/75 px-2 py-0.5 text-[11px] text-white">
            {current.showTime} · {current.segmentLabel}
          </div>
          {current.peopleCount === 0 && (
            <div className="absolute right-2 bottom-2 bg-[var(--chart-4)] px-2 py-0.5 text-[11px] font-semibold text-white">
              YOLO: 0 people
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-2 border border-[var(--line)] bg-[var(--panel-2)] p-2.5">
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
            <div>
              <dt className="text-[var(--fg-faint)]">Frame similarity</dt>
              <dd className="font-semibold text-[var(--fg)]">
                {current.similarity !== null ? current.similarity.toFixed(3) : 'start'}
                {cutIndices.has(second) ? ' (cut)' : ''}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--fg-faint)]">YOLOv10 people</dt>
              <dd
                className={
                  current.peopleCount === 0
                    ? 'font-semibold text-[var(--chart-4)]'
                    : 'font-semibold text-[var(--fg)]'
                }
              >
                {current.peopleCount}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--fg-faint)]">Auto segments</dt>
              <dd className="font-semibold text-[var(--fg)]">
                {autoSegments.length} ({cutIndices.size} cuts)
              </dd>
            </div>
            <div>
              <dt className="text-[var(--fg-faint)]">Human ground truth</dt>
              <dd className="font-semibold text-[var(--fg)]">9 looks · 5 cutaways</dd>
            </div>
          </dl>

          <p className="border-t border-[var(--line)] pt-2 text-[11px] leading-relaxed text-[var(--fg-muted)]">
            {current.note ??
              `Part of ${current.segmentLabel}. ${zeroPeopleFrames} of ${TOTAL_SECONDS} frames in this minute have zero YOLO person detections.`}
          </p>

          <div className="flex flex-wrap gap-1 pt-1">
            {[
              { sec: 6, label: 'Missed look swap (02:17)' },
              { sec: 14, label: 'B-roll 0 people (02:25)' },
              { sec: 20, label: 'Angle cut (02:31)' },
            ].map((jump) => (
              <button
                key={jump.sec}
                type="button"
                onClick={() => {
                  setIsPlaying(false)
                  setSecond(jump.sec)
                }}
                className="cursor-pointer border border-[var(--line)] bg-[var(--panel)] px-1.5 py-0.5 text-[10px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
              >
                {jump.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive CLIP similarity timeline + segment comparison tracks */}
      <div className="space-y-2 border-t border-[var(--line)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-muted)]">
          <span>CLIP cosine similarity between consecutive seconds (click to scrub)</span>
          <span>Red ticks = YOLO 0 people</span>
        </div>

        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="h-auto w-full cursor-pointer border border-[var(--line)] bg-[var(--panel-2)]"
          role="img"
          aria-label="CLIP cosine similarity across 60 seconds with adjustable cut threshold"
          onClick={(event) => {
            setIsPlaying(false)
            setSecond(
              indexFromSvgClick(event, {
                chartW,
                padL,
                plotW,
                maxIndex: TOTAL_SECONDS - 1,
              }),
            )
          }}
        >
          {[0.5, 0.75, 1.0].map((val) => (
            <g key={val}>
              <line
                x1={padL}
                y1={yForSim(val)}
                x2={chartW - padR}
                y2={yForSim(val)}
                stroke="var(--line)"
              />
              <text
                x={padL - 4}
                y={yForSim(val) + 3}
                textAnchor="end"
                fontSize="9"
                fill="var(--fg-faint)"
              >
                {val.toFixed(2)}
              </text>
            </g>
          ))}

          {/* Cut markers where similarity < threshold */}
          {Array.from(cutIndices).map((idx) => (
            <line
              key={idx}
              x1={xForSecond(idx)}
              y1={padT}
              x2={xForSecond(idx)}
              y2={chartH - padB}
              stroke="var(--chart-2)"
              strokeWidth={1}
              opacity={0.45}
            />
          ))}

          {/* Zero-person B-roll ticks */}
          {SHOW_FRAMES.filter((frame) => frame.peopleCount === 0).map((frame) => (
            <rect
              key={`zero-${frame.second}`}
              x={xForSecond(frame.second) - 3}
              y={chartH - padB - 5}
              width={6}
              height={5}
              fill="var(--chart-4)"
            />
          ))}

          {/* Similarity curve */}
          <path d={simPathD} fill="none" stroke="var(--chart-1)" strokeWidth={1.75} />

          {/* Threshold line */}
          <line
            x1={padL}
            y1={yForSim(threshold)}
            x2={chartW - padR}
            y2={yForSim(threshold)}
            stroke="var(--chart-2)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />

          {/* Current second cursor */}
          <line
            x1={xForSecond(second)}
            y1={padT}
            x2={xForSecond(second)}
            y2={chartH - padB}
            stroke="var(--accent)"
            strokeWidth={1.5}
          />

          {[0, 15, 30, 45, 59].map((sec) => (
            <text
              key={sec}
              x={xForSecond(sec)}
              y={chartH - 5}
              textAnchor="middle"
              fontSize="9"
              fill="var(--fg-faint)"
            >
              {SHOW_FRAMES[sec].showTime}
            </text>
          ))}
        </svg>

        {/* Aligned Auto vs Human tracks */}
        <div className="space-y-1.5 text-[10px]">
          <div className="flex items-center gap-2">
            <span className="w-20 shrink-0 text-[var(--fg-faint)]">
              Auto ({autoSegments.length})
            </span>
            <div className="relative h-4 flex-1 border border-[var(--line)] bg-[var(--panel-2)]">
              {autoSegments.map((seg) => (
                <button
                  key={seg.index}
                  type="button"
                  title={`Auto segment ${seg.index}: ${SHOW_FRAMES[seg.startFrame].showTime}–${SHOW_FRAMES[seg.endFrame].showTime}`}
                  onClick={() => {
                    setIsPlaying(false)
                    setSecond(seg.startFrame)
                  }}
                  style={{
                    left: `${(seg.startFrame / TOTAL_SECONDS) * 100}%`,
                    width: `${((seg.endFrame - seg.startFrame + 1) / TOTAL_SECONDS) * 100}%`,
                  }}
                  className="absolute top-0 bottom-0 cursor-pointer border-r border-[var(--panel)] bg-[var(--chart-1)]/75 hover:bg-[var(--chart-1)]"
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-20 shrink-0 text-[var(--fg-faint)]">Human (14)</span>
            <div className="relative h-4 flex-1 border border-[var(--line)] bg-[var(--panel-2)]">
              {HUMAN_SHOW_SEGMENTS.map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  title={`${seg.label}: ${SHOW_FRAMES[seg.start].showTime}–${SHOW_FRAMES[seg.end].showTime}`}
                  onClick={() => {
                    setIsPlaying(false)
                    setSecond(seg.start)
                  }}
                  style={{
                    left: `${(seg.start / TOTAL_SECONDS) * 100}%`,
                    width: `${((seg.end - seg.start + 1) / TOTAL_SECONDS) * 100}%`,
                    backgroundColor: KIND_COLOR[seg.kind],
                  }}
                  className="absolute top-0 bottom-0 cursor-pointer border-r border-[var(--panel)] opacity-80 hover:opacity-100"
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pl-22 text-[10px] text-[var(--fg-faint)]">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 bg-[var(--chart-1)]" /> Look
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 bg-[var(--chart-2)]" /> Side-angle cut
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 bg-[var(--chart-4)]" /> B-roll / empty
              runway
            </span>
          </div>
        </div>
      </div>

      <figcaption className="border-t border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[11px] text-[var(--fg-muted)]">
        One minute (1 fps) from{' '}
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="text-[var(--accent)] underline"
        >
          {credit}
        </a>{' '}
        embedded with <code>clip-vit-base-patch32</code> and scanned with YOLOv10. Drag
        the cut threshold to see why embedding drops split mid-look close-ups while
        missing same-camera look swaps.
      </figcaption>
    </figure>
  )
}
