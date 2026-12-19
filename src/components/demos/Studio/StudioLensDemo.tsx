import { useMemo, useState, type PointerEvent } from 'react'
import { FocusPlane } from './FocusPlane'
import {
  type BufferView,
  SKIP_COC_THRESHOLD,
  computeSignedCoc,
  generateVogelSpiral,
  selectVogelTapCount,
  sharpRows,
} from './optics'

const BANDS = 24
const BAND_INDICES = Array.from({ length: BANDS }, (_, i) => i)

const BUFFER_MODES: ReadonlyArray<{ readonly id: BufferView; readonly label: string }> = [
  { id: 'final', label: 'Final frame' },
  { id: 'coc', label: 'Signed CoC (.a)' },
  { id: 'vogel', label: 'Vogel spiral' },
]

function cocBandColor(signedCoc: number): string {
  const abs = Math.abs(signedCoc)
  const intensity = Math.min(1, abs / 12)
  if (signedCoc < 0) {
    // Near (closer than focal plane): cyan-blue
    const r = Math.round(18 + 24 * intensity)
    const g = Math.round(88 + 128 * intensity)
    const b = Math.round(156 + 96 * intensity)
    return `rgb(${r}, ${g}, ${b})`
  }
  // Far (behind focal plane): amber-orange
  const r = Math.round(166 + 86 * intensity)
  const g = Math.round(78 + 72 * intensity)
  const b = Math.round(24 + 20 * intensity)
  return `rgb(${r}, ${g}, ${b})`
}

export function StudioLensDemo() {
  const [view, setView] = useState<BufferView>('final')
  const [fNumber, setFNumber] = useState(1.8)
  const [focusPct, setFocusPct] = useState(50)
  const [probePct, setProbePct] = useState(78)
  const [vignette, setVignette] = useState(true)

  const focusNorm = focusPct / 100
  const probeNorm = probePct / 100

  const probeSignedCoc = useMemo(
    () => computeSignedCoc(probeNorm, { focusNorm, fNumber }),
    [probeNorm, focusNorm, fNumber],
  )
  const probeAbsCoc = Math.abs(probeSignedCoc)
  const probeTapCount = selectVogelTapCount(probeAbsCoc)
  const vogelTaps = useMemo(() => generateVogelSpiral(probeAbsCoc, 2.9), [probeAbsCoc])

  // Preview stage geometry (400x240)
  const screenTop = 22
  const screenH = 194
  const focusLineY = screenTop + focusNorm * screenH
  const probeCanvasX = 200
  const probeCanvasY = screenTop + probeNorm * screenH
  const probeVisualRadius = Math.max(8, probeAbsCoc * 2.9)

  const [top, bottom] = sharpRows({ focusNorm, fNumber })

  function probe(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const y = ((event.clientY - rect.top) / rect.height) * 240
    setProbePct(Math.round(Math.max(8, Math.min(92, (100 * (y - screenTop)) / screenH))))
  }

  const regionLabel =
    probeAbsCoc <= SKIP_COC_THRESHOLD
      ? 'in focus (DoF skipped)'
      : probeSignedCoc < 0
        ? 'near focus (in front of plane)'
        : 'far focus (behind plane)'

  return (
    <figure
      id="studio-lens"
      aria-label="Depth of field on a tilted screen"
      className="not-prose my-8 scroll-mt-20 border border-[var(--line-strong)] bg-[var(--panel)] font-mono text-xs text-[var(--fg)]"
    >
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
        <div
          className="flex flex-wrap items-center gap-1"
          role="group"
          aria-label="GPU buffer view"
        >
          {BUFFER_MODES.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={view === option.id}
              onClick={() => setView(option.id)}
              className={
                view === option.id
                  ? 'cursor-pointer border border-[var(--accent)] bg-[var(--accent)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-ink)]'
                  : 'cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }
            >
              {option.label}
            </button>
          ))}
        </div>

        <button
          disabled={view !== 'final'}
          type="button"
          aria-pressed={vignette}
          onClick={() => setVignette((prev) => !prev)}
          className="cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg)] disabled:cursor-default disabled:opacity-50"
        >
          {vignette ? 'Vignette on' : 'Vignette off'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-[35%_minmax(0,1fr)]">
        <FocusPlane focusNorm={focusNorm} probeNorm={probeNorm} fNumber={fNumber} />

        {/* GPU buffer preview */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-muted)]">
            <span>
              {view === 'final' && 'Rendered frame (sharp + half-res DoF + finish)'}
              {view === 'coc' && 'Alpha channel (scene_col.a signed blur radius)'}
              {view === 'vogel' && 'Half-res Vogel spiral taps at probed pixel'}
            </span>
            <span className="text-[var(--fg)]">
              {probeTapCount === 0
                ? '0 taps (skipped)'
                : `${probeTapCount} taps (half-res)`}
            </span>
          </div>

          <div className="relative overflow-hidden border border-[var(--line)] bg-[#0b0d12]">
            <svg
              viewBox="0 0 400 240"
              className="block h-auto w-full cursor-crosshair touch-pan-x"
              role="img"
              aria-label="Simulated GPU output showing tilted screen depth of field, signed circle of confusion, or Vogel spiral taps"
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return
                event.currentTarget.setPointerCapture(event.pointerId)
                probe(event)
              }}
              onPointerMove={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) probe(event)
              }}
            >
              <defs>
                <clipPath id="studio-screen-clip">
                  <polygon points="50,22 350,22 372,216 28,216" />
                </clipPath>
                <linearGradient id="studio-alpha" x2="0" y2="1">
                  <stop
                    stopColor={cocBandColor(computeSignedCoc(0, { focusNorm, fNumber }))}
                  />
                  <stop offset={top} stopColor="#422e27" />
                  <stop offset={top} stopColor="#715d3a" />
                  <stop offset={bottom} stopColor="#715d3a" />
                  <stop offset={bottom} stopColor="#112440" />
                  <stop
                    offset={1}
                    stopColor={cocBandColor(computeSignedCoc(1, { focusNorm, fNumber }))}
                  />
                </linearGradient>
                <linearGradient id="studio-bg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#121622" />
                  <stop offset="100%" stopColor="#0d1018" />
                </linearGradient>
                <radialGradient id="studio-vignette" cx="50%" cy="48%" r="65%">
                  <stop offset="45%" stopColor="rgba(0,0,0,0)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.48)" />
                </radialGradient>
                {BAND_INDICES.map((idx) => {
                  const yNorm = (idx + 0.5) / BANDS
                  const absCoc = Math.abs(computeSignedCoc(yNorm, { focusNorm, fNumber }))
                  const blur =
                    absCoc <= SKIP_COC_THRESHOLD
                      ? 0
                      : Math.min(5.5, (absCoc - SKIP_COC_THRESHOLD) * 0.4)
                  return (
                    <filter key={idx} id={`studio-band-blur-${idx}`}>
                      <feGaussianBlur stdDeviation={blur.toFixed(2)} />
                    </filter>
                  )
                })}
                {BAND_INDICES.map((idx) => {
                  const y0 = screenTop + (idx / BANDS) * screenH
                  const bandH = screenH / BANDS + 1
                  return (
                    <clipPath key={idx} id={`studio-band-clip-${idx}`}>
                      <rect x={28} y={y0} width={356} height={bandH} />
                    </clipPath>
                  )
                })}
              </defs>

              {/* Studio backdrop + desk */}
              <rect x={0} y={0} width={400} height={240} fill="url(#studio-bg)" />
              <rect x={0} y={192} width={400} height={48} fill="#19191c" />

              {/* Laptop lid outline */}
              <polygon
                points="42,14 358,14 382,224 18,224"
                fill="#1a1d24"
                stroke="#4b5563"
                strokeWidth={1.5}
              />

              {/* Clipped screen interior */}
              <g clipPath="url(#studio-screen-clip)">
                {view === 'coc' ? (
                  <rect
                    x={28}
                    y={screenTop}
                    width={344}
                    height={screenH}
                    fill="url(#studio-alpha)"
                  />
                ) : (
                  BAND_INDICES.map((idx) => (
                    <g key={idx} clipPath={`url(#studio-band-clip-${idx})`}>
                      <g filter={`url(#studio-band-blur-${idx})`}>
                        <image
                          href="/img/demos/stage-dark.jpg"
                          x={28}
                          y={screenTop}
                          width={344}
                          height={screenH}
                          preserveAspectRatio="xMidYMid slice"
                        />
                      </g>
                    </g>
                  ))
                )}

                {/* Focus plane indicator */}
                <line
                  x1={32}
                  y1={focusLineY}
                  x2={382}
                  y2={focusLineY}
                  stroke="#f5d399"
                  strokeWidth={1.25}
                  strokeDasharray="4 4"
                />
                <text
                  x={66}
                  y={focusLineY - 4}
                  fill="#f5d399"
                  stroke="#121214"
                  strokeWidth={2}
                  paintOrder="stroke"
                  fontSize={9}
                  fontWeight={600}
                >
                  FOCUS · 0 px
                </text>

                {view === 'final' && vignette && (
                  <rect
                    x={0}
                    y={0}
                    width={400}
                    height={240}
                    fill="url(#studio-vignette)"
                  />
                )}
              </g>

              {/* Vogel spiral tap overlay */}
              {view === 'vogel' && probeTapCount > 0 && (
                <g>
                  <circle
                    cx={probeCanvasX}
                    cy={probeCanvasY}
                    r={probeVisualRadius}
                    fill="var(--accent)"
                    fillOpacity={0.14}
                    stroke="var(--accent-on-dark)"
                    strokeWidth={1.25}
                  />
                  {vogelTaps.map((tap) => (
                    <circle
                      key={tap.index}
                      cx={probeCanvasX + tap.dx}
                      cy={probeCanvasY + tap.dy}
                      r={2.2}
                      fill={tap.index <= 6 ? '#fbbf24' : '#34d399'}
                    />
                  ))}
                  <circle cx={probeCanvasX} cy={probeCanvasY} r={3} fill="#ffffff" />
                </g>
              )}

              {(view !== 'vogel' || probeTapCount === 0) && (
                <circle
                  cx={probeCanvasX}
                  cy={probeCanvasY}
                  r={4}
                  fill="none"
                  stroke="var(--accent-on-dark)"
                  strokeWidth={1.5}
                />
              )}

              {view === 'coc' && (
                <g>
                  <rect
                    x={10}
                    y={216}
                    width={380}
                    height={18}
                    fill="rgba(11,13,18,0.86)"
                  />
                  <text x={28} y={228} fill="#38bdf8" fontSize={9}>
                    ■ Near (−)
                  </text>
                  <text x={150} y={228} fill="#f5d399" fontSize={9}>
                    ■ Sharp (skip)
                  </text>
                  <text x={309} y={228} fill="#fb923c" fontSize={9}>
                    ■ Far (+)
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--line)] bg-[var(--panel-2)] px-2.5 py-1.5 text-[11px]">
            <span>
              Probed row: CoC ={' '}
              <strong className="text-[var(--fg)]">
                {probeSignedCoc >= 0
                  ? `+${probeSignedCoc.toFixed(1)}`
                  : probeSignedCoc.toFixed(1)}{' '}
                px
              </strong>
            </span>
            <span className="text-[var(--fg-muted)]">{regionLabel}</span>
          </div>
        </div>
      </div>

      {/* Interactive sliders */}
      <div className="grid grid-cols-1 gap-3 border-t border-[var(--line)] bg-[var(--panel-2)] px-3 py-2.5 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-[11px]">
          <span className="flex items-center justify-between">
            <span className="text-[var(--fg-muted)]">Aperture</span>
            <span className="text-[var(--fg)]">f/{fNumber.toFixed(1)}</span>
          </span>
          <input
            type="range"
            aria-label="Aperture f-number"
            min={1.2}
            max={8.0}
            step={0.2}
            value={fNumber}
            onChange={(event) => setFNumber(Number(event.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </label>

        <label className="flex flex-col gap-1 text-[11px]">
          <span className="flex items-center justify-between">
            <span className="text-[var(--fg-muted)]">Focus plane</span>
            <span className="text-[var(--fg)]">{focusPct}% down screen</span>
          </span>
          <input
            type="range"
            aria-label="Focus plane position"
            min={15}
            max={85}
            step={1}
            value={focusPct}
            onChange={(event) => setFocusPct(Number(event.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </label>

        <label className="flex flex-col gap-1 text-[11px]">
          <span className="flex items-center justify-between">
            <span className="text-[var(--fg-muted)]">Probed pixel row</span>
            <span className="text-[var(--fg)]">{probePct}% down screen</span>
          </span>
          <input
            type="range"
            aria-label="Probed pixel row"
            min={8}
            max={92}
            step={1}
            value={probePct}
            onChange={(event) => setProbePct(Number(event.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </label>
      </div>
    </figure>
  )
}
