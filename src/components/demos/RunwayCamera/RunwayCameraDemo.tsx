import { useEffect, useMemo, useState } from 'react'
import {
  gaussianSmoothing,
  getBBoxCenterX,
  getBoundedBBoxCenterX,
  getCropLeft,
  getKernelWeights,
} from './camera'
import { WALK_DEMO_META, WALK_FRAMES } from './runwayData'
import { indexFromSvgClick, spriteTileStyle } from './view'

type CameraMode = 'center' | 'raw' | 'smoothed'

const { cols, rows, fps, width, height, targetWidth, spriteUrl, credit, sourceUrl } =
  WALK_DEMO_META

const STATIC_CENTER = Math.round(width / 2)
const FRAME_COUNT = WALK_FRAMES.length

export function RunwayCameraDemo() {
  const [frameIndex, setFrameIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [mode, setMode] = useState<CameraMode>('smoothed')
  const [sigma, setSigma] = useState(1.5)
  const [applyHumanFixes, setApplyHumanFixes] = useState(true)
  const [showBoxes, setShowBoxes] = useState(true)

  useEffect(() => {
    if (!isPlaying) return
    const interval = window.setInterval(
      () => {
        setFrameIndex((current) => (current + 1) % FRAME_COUNT)
      },
      Math.round(1000 / fps),
    )
    return () => window.clearInterval(interval)
  }, [isPlaying])

  const rawCenters = useMemo(() => {
    return WALK_FRAMES.map((frame) => {
      const boxIndex = applyHumanFixes ? frame.correctedBoxIndex : 0
      const box = frame.boxes[boxIndex] ?? frame.boxes[0]
      if (!box) return STATIC_CENTER
      return getBoundedBBoxCenterX(getBBoxCenterX(box.xMin, box.xMax), {
        targetImgWidth: targetWidth,
        originalImgWidth: width,
      })
    })
  }, [applyHumanFixes])

  const smoothedCenters = useMemo(() => {
    return gaussianSmoothing(
      rawCenters,
      Math.max(1, Math.floor(rawCenters.length / 5)),
      sigma,
    )
  }, [rawCenters, sigma])

  const activeCenters = useMemo(() => {
    if (mode === 'center') return WALK_FRAMES.map(() => STATIC_CENTER)
    if (mode === 'raw') return rawCenters
    return smoothedCenters
  }, [mode, rawCenters, smoothedCenters])

  const kernelWeights = useMemo(() => getKernelWeights(sigma, 5), [sigma])

  const currentFrame = WALK_FRAMES[frameIndex]
  const activeBoxIndex = applyHumanFixes ? currentFrame.correctedBoxIndex : 0
  const activeBox = currentFrame.boxes[activeBoxIndex] ?? currentFrame.boxes[0]
  const isWrongPick = !applyHumanFixes && currentFrame.correctedBoxIndex !== 0
  const currentCenterX = activeCenters[frameIndex]
  const currentCropLeft = getCropLeft(currentCenterX, targetWidth)
  const currentTime = (frameIndex / fps).toFixed(2)

  // Chart geometry for camera X-position SVG
  const chartW = 560
  const chartH = 128
  const padL = 34
  const padR = 10
  const padT = 12
  const padB = 22
  const plotW = chartW - padL - padR
  const plotH = chartH - padT - padB

  const yMin = applyHumanFixes ? 280 : 80
  const yMax = 460
  const xForFrame = (idx: number) => padL + (idx / (FRAME_COUNT - 1)) * plotW
  const yForPx = (px: number) => {
    const clamped = Math.min(Math.max(px, yMin), yMax)
    return padT + (1 - (clamped - yMin) / (yMax - yMin)) * plotH
  }

  const rawPathD = rawCenters
    .map(
      (px, idx) =>
        `${idx === 0 ? 'M' : 'L'}${xForFrame(idx).toFixed(1)},${yForPx(px).toFixed(1)}`,
    )
    .join(' ')
  const smoothedPathD = smoothedCenters
    .map(
      (px, idx) =>
        `${idx === 0 ? 'M' : 'L'}${xForFrame(idx).toFixed(1)},${yForPx(px).toFixed(1)}`,
    )
    .join(' ')

  const maxRawJump = useMemo(() => {
    let best = 0
    for (let i = 1; i < rawCenters.length; i++) {
      best = Math.max(best, Math.abs(rawCenters[i] - rawCenters[i - 1]))
    }
    return Math.round(best)
  }, [rawCenters])

  const maxSmoothJump = useMemo(() => {
    let best = 0
    for (let i = 1; i < smoothedCenters.length; i++) {
      best = Math.max(best, Math.abs(smoothedCenters[i] - smoothedCenters[i - 1]))
    }
    return Math.round(best * 10) / 10
  }, [smoothedCenters])

  const tileStyle = spriteTileStyle(frameIndex, { spriteUrl, cols, rows })

  return (
    <figure className="not-prose my-8 border border-[var(--line-strong)] bg-[var(--panel)] font-mono text-xs text-[var(--fg)]">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
        <div
          className="flex flex-wrap items-center gap-1"
          role="group"
          aria-label="Camera mode"
        >
          {(
            [
              { id: 'center', label: 'Center crop' },
              { id: 'raw', label: 'Raw YOLO' },
              { id: 'smoothed', label: 'Smoothed' },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={mode === option.id}
              onClick={() => setMode(option.id)}
              className={
                mode === option.id
                  ? 'cursor-pointer border border-[var(--accent)] bg-[var(--accent)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-ink)]'
                  : 'cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={applyHumanFixes}
            onClick={() => setApplyHumanFixes((prev) => !prev)}
            className={
              applyHumanFixes
                ? 'cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg)]'
                : 'cursor-pointer border border-[var(--chart-4)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--chart-4)]'
            }
          >
            {applyHumanFixes
              ? 'Back-office fix: on (2 frames)'
              : 'Back-office fix: off (raw top-1)'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false)
              setFrameIndex(51)
            }}
            className="cursor-pointer border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]"
          >
            Jump to f52
          </button>
        </div>
      </div>

      {/* Main visual stage: 16:9 landscape + 9:16 portrait side-by-side */}
      <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-[minmax(0,1fr)_160px] sm:items-stretch">
        {/* Landscape 16:9 source frame with YOLO + crop overlay */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] text-[var(--fg-muted)]">
            <span>Landscape source (16:9)</span>
            <span>
              {currentFrame.boxes.length} people detected
              {isWrongPick ? ' · wrong top pick (guest)' : ''}
            </span>
          </div>
          <div className="relative aspect-[16/9] w-full overflow-hidden border border-[var(--line)] bg-black">
            <div className="h-full w-full" style={tileStyle} aria-hidden="true" />
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {/* Darken outside the 9:16 crop window */}
              <rect
                x={0}
                y={0}
                width={currentCropLeft}
                height={height}
                fill="rgba(0,0,0,0.52)"
              />
              <rect
                x={currentCropLeft + targetWidth}
                y={0}
                width={Math.max(0, width - (currentCropLeft + targetWidth))}
                height={height}
                fill="rgba(0,0,0,0.52)"
              />

              {/* Detected YOLO boxes */}
              {showBoxes &&
                currentFrame.boxes.map((box, idx) => {
                  const isActive = idx === activeBoxIndex
                  const stroke = isActive
                    ? isWrongPick
                      ? 'var(--chart-4)'
                      : 'var(--chart-6)'
                    : 'rgba(255,255,255,0.45)'
                  return (
                    <rect
                      key={`${box.xMin}-${box.yMin}-${idx}`}
                      x={box.xMin}
                      y={box.yMin}
                      width={box.xMax - box.xMin}
                      height={box.yMax - box.yMin}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isActive ? 2.5 : 1.25}
                      strokeDasharray={isActive ? undefined : '4 3'}
                    />
                  )
                })}

              {/* Active 9:16 virtual camera frame */}
              <rect
                x={currentCropLeft}
                y={1}
                width={targetWidth}
                height={height - 2}
                fill="none"
                stroke={
                  mode === 'smoothed'
                    ? 'var(--chart-1)'
                    : mode === 'raw'
                      ? 'var(--chart-2)'
                      : '#ffffff'
                }
                strokeWidth={2.5}
              />
              <line
                x1={currentCenterX}
                y1={0}
                x2={currentCenterX}
                y2={height}
                stroke={
                  mode === 'smoothed'
                    ? 'var(--chart-1)'
                    : mode === 'raw'
                      ? 'var(--chart-2)'
                      : '#ffffff'
                }
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={0.75}
              />
            </svg>
          </div>
        </div>

        {/* Portrait 9:16 cropped output */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] text-[var(--fg-muted)]">
            <span>Portrait (9:16)</span>
            <span>x={currentCropLeft}px</span>
          </div>
          <div className="relative mx-auto aspect-[203/360] w-[140px] overflow-hidden border border-[var(--line-strong)] bg-black sm:w-full">
            <div
              className="absolute top-0 left-0 h-full will-change-transform"
              style={{
                width: `${(width / targetWidth) * 100}%`,
                transform: `translateX(${-(currentCropLeft / width) * 100}%)`,
              }}
              aria-hidden="true"
            >
              <div className="h-full w-full" style={tileStyle} />
            </div>
          </div>
        </div>
      </div>

      {/* Playback & sigma controls */}
      <div className="grid grid-cols-1 gap-3 border-t border-[var(--line)] bg-[var(--panel-2)] px-3 py-2.5 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="w-14 shrink-0 cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] font-semibold text-[var(--fg)]"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <label className="flex min-w-0 flex-1 items-center gap-2 text-[11px] text-[var(--fg-muted)]">
            <span className="shrink-0">
              f{String(frameIndex + 1).padStart(2, '0')}/{FRAME_COUNT} ({currentTime}s)
            </span>
            <input
              type="range"
              aria-label="Frame position"
              min={0}
              max={FRAME_COUNT - 1}
              value={frameIndex}
              onChange={(event) => {
                setIsPlaying(false)
                setFrameIndex(Number(event.target.value))
              }}
              className="min-w-0 flex-1 accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-[11px] text-[var(--fg-muted)]">
            <span className="shrink-0">sigma={sigma.toFixed(1)}</span>
            <input
              type="range"
              aria-label="Gaussian sigma"
              min={0}
              max={4}
              step={0.1}
              value={sigma}
              onChange={(event) => {
                setSigma(Number(event.target.value))
                setMode('smoothed')
              }}
              className="min-w-0 flex-1 accent-[var(--accent)]"
            />
          </label>
          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] text-[var(--fg-muted)]">
            <input
              type="checkbox"
              checked={showBoxes}
              onChange={(event) => setShowBoxes(event.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span>Boxes</span>
          </label>
        </div>
      </div>

      {/* Synced camera path chart + live kernel weights */}
      <div className="grid grid-cols-1 gap-3 border-t border-[var(--line)] p-3 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-muted)]">
            <span>Camera horizontal center across frames (640px wide)</span>
            <span className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2 w-2 bg-[var(--chart-2)]" />
                Raw (max Δ{maxRawJump}px)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2 w-2 bg-[var(--chart-1)]" />
                Smoothed (max Δ{maxSmoothJump}px)
              </span>
            </span>
          </div>
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="h-auto w-full cursor-pointer border border-[var(--line)] bg-[var(--panel-2)]"
            role="img"
            aria-label="Raw YOLO center versus Gaussian smoothed camera path across 56 frames"
            onClick={(event) => {
              setIsPlaying(false)
              setFrameIndex(
                indexFromSvgClick(event, {
                  chartW,
                  padL,
                  plotW,
                  maxIndex: FRAME_COUNT - 1,
                }),
              )
            }}
          >
            {/* Horizontal grid lines */}
            {[yMin, STATIC_CENTER, yMax].map((val) => (
              <g key={val}>
                <line
                  x1={padL}
                  y1={yForPx(val)}
                  x2={chartW - padR}
                  y2={yForPx(val)}
                  stroke="var(--line)"
                  strokeDasharray={val === STATIC_CENTER ? '4 4' : undefined}
                />
                <text
                  x={padL - 4}
                  y={yForPx(val) + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--fg-faint)"
                >
                  {val}
                </text>
              </g>
            ))}

            {/* Raw YOLO path */}
            <path
              d={rawPathD}
              fill="none"
              stroke="var(--chart-2)"
              strokeWidth={1.5}
              opacity={0.85}
            />

            {/* Smoothed path */}
            <path
              d={smoothedPathD}
              fill="none"
              stroke="var(--chart-1)"
              strokeWidth={2.25}
            />

            {/* Playhead */}
            <line
              x1={xForFrame(frameIndex)}
              y1={padT}
              x2={xForFrame(frameIndex)}
              y2={chartH - padB}
              stroke="var(--accent)"
              strokeWidth={1.5}
            />
            <circle
              cx={xForFrame(frameIndex)}
              cy={yForPx(currentCenterX)}
              r={3.5}
              fill="var(--accent)"
            />

            {/* X-axis ticks */}
            {[0, 14, 28, 42, 55].map((tick) => (
              <text
                key={tick}
                x={xForFrame(tick)}
                y={chartH - 6}
                textAnchor="middle"
                fontSize="9"
                fill="var(--fg-faint)"
              >
                f{tick + 1}
              </text>
            ))}
          </svg>
        </div>

        {/* Live Gaussian kernel weight distribution */}
        <div className="flex flex-col justify-between">
          <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--fg-muted)]">
            <span>Kernel weights (sigma {sigma.toFixed(1)})</span>
            <span>center {kernelWeights[5]?.percent ?? 0}%</span>
          </div>
          <div className="flex h-[108px] items-end gap-1 border border-[var(--line)] bg-[var(--panel-2)] px-2 pt-3 pb-1">
            {kernelWeights.map((entry) => {
              const barHeight = Math.max(2, Math.round((entry.percent / 100) * 180))
              return (
                <div
                  key={entry.offset}
                  className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1"
                  title={`Offset ${entry.label}: ${entry.percent}%`}
                >
                  <div
                    className="w-full bg-[var(--chart-1)] transition-[height] duration-150"
                    style={{
                      height: `${Math.min(72, barHeight)}px`,
                      opacity: entry.offset === 0 ? 1 : 0.72,
                    }}
                  />
                  <span className="text-[9px] text-[var(--fg-faint)]">{entry.label}</span>
                </div>
              )
            })}
          </div>
          <p className="mt-1 text-[10px] text-[var(--fg-faint)]">
            Active box:{' '}
            {activeBox
              ? `x=[${activeBox.xMin}..${activeBox.xMax}] (${activeBox.score})`
              : 'none'}
          </p>
        </div>
      </div>

      <figcaption className="border-t border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[11px] text-[var(--fg-muted)]">
        Real YOLOv10 (<code>onnx-community/yolov10m</code>, quantized, threshold 0.6)
        detections on 56 frames (12 fps) from{' '}
        <a
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="text-[var(--accent)] underline"
        >
          {credit}
        </a>
        . Toggle the back-office fix to see frames 52 and 54 snap to a front-row guest
        when <code>predictions[0]</code> picks the wrong person.
      </figcaption>
    </figure>
  )
}
