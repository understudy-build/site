import { useMemo, useState } from 'react'
import {
  type BufferView,
  SKIP_COC_THRESHOLD,
  computeSignedCoc,
  generateVogelSpiral,
  selectVogelTapCount,
} from './optics'

const BANDS = 24
const BAND_INDICES = Array.from({ length: BANDS }, (_, i) => i)

const MOCK_CARDS = [
  { y: 74, title: 'Pass 1 · SCENE_WGSL', accent: '#60a5fa', barWidth: 136 },
  { y: 114, title: 'Pass 2 · DOWNSAMPLE_MIPS', accent: '#34d399', barWidth: 172 },
  { y: 154, title: 'Pass 3 · DOF_HALF (Vogel)', accent: '#f59e0b', barWidth: 114 },
  { y: 194, title: 'Pass 4 · FINISH_PACK NV12', accent: '#a78bfa', barWidth: 156 },
] as const

const BUFFER_MODES: ReadonlyArray<{ readonly id: BufferView; readonly label: string }> = [
  { id: 'final', label: 'Final frame' },
  { id: 'coc', label: 'Signed CoC (.a)' },
  { id: 'vogel', label: 'Vogel spiral' },
]

function cocBandColor(signedCoc: number): string {
  const abs = Math.abs(signedCoc)
  if (abs <= SKIP_COC_THRESHOLD) return '#16281c'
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
  const [filmTone, setFilmTone] = useState(true)

  const focusNorm = focusPct / 100
  const probeNorm = probePct / 100

  const probeSignedCoc = useMemo(
    () => computeSignedCoc(probeNorm, { focusNorm, fNumber }),
    [probeNorm, focusNorm, fNumber],
  )
  const probeAbsCoc = Math.abs(probeSignedCoc)
  const probeTapCount = selectVogelTapCount(probeAbsCoc)
  const vogelTaps = useMemo(() => generateVogelSpiral(probeAbsCoc, 2.9), [probeAbsCoc])

  const topCoc = computeSignedCoc(0.08, { focusNorm, fNumber })
  const bottomCoc = computeSignedCoc(0.92, { focusNorm, fNumber })

  // Side-view SVG geometry: camera on the left, tilted laptop lid on the right
  const camX = 28
  const camY = 92
  const lidTop = { x: 184, y: 26 }
  const lidBot = { x: 146, y: 152 }
  const focusX = lidTop.x + (lidBot.x - lidTop.x) * focusNorm
  const focusY = lidTop.y + (lidBot.y - lidTop.y) * focusNorm
  const probeSideX = lidTop.x + (lidBot.x - lidTop.x) * probeNorm
  const probeSideY = lidTop.y + (lidBot.y - lidTop.y) * probeNorm

  // Preview stage geometry (400x240)
  const screenTop = 22
  const screenH = 194
  const focusLineY = screenTop + focusNorm * screenH
  const probeCanvasX = 228
  const probeCanvasY = screenTop + probeNorm * screenH
  const probeVisualRadius = Math.max(8, probeAbsCoc * 2.9)

  const regionLabel =
    probeAbsCoc <= SKIP_COC_THRESHOLD
      ? 'in focus (DoF skipped)'
      : probeSignedCoc < 0
        ? 'near focus (in front of plane)'
        : 'far focus (behind plane)'

  return (
    <figure className="not-prose my-8 border border-[var(--line-strong)] bg-[var(--panel)] font-mono text-xs text-[var(--fg)]">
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
          type="button"
          aria-pressed={filmTone}
          onClick={() => setFilmTone((prev) => !prev)}
          className={
            filmTone
              ? 'cursor-pointer border border-[var(--line-strong)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg)]'
              : 'cursor-pointer border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-[11px] text-[var(--fg-muted)] hover:text-[var(--fg)]'
          }
        >
          {filmTone ? 'Tone: Film (shoulder + vignette)' : 'Tone: Neutral (exact colors)'}
        </button>
      </div>

      {/* Main grid: side-view optics diagram + GPU screen preview */}
      <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-[215px_minmax(0,1fr)]">
        {/* Side view: virtual camera vs tilted screen plane */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] text-[var(--fg-muted)]">
            <span>Side view: camera vs screen</span>
          </div>
          <div className="border border-[var(--line)] bg-[var(--panel-2)] p-2">
            <svg
              viewBox="0 0 212 180"
              className="block h-auto w-full"
              role="img"
              aria-label="Side view of the virtual camera looking at a tilted laptop screen and vertical focal plane"
            >
              {/* Desk line */}
              <line
                x1={10}
                y1={160}
                x2={202}
                y2={160}
                stroke="var(--line-strong)"
                strokeWidth={1}
              />
              {/* Keyboard base */}
              <line
                x1={84}
                y1={155}
                x2={146}
                y2={155}
                stroke="var(--fg-muted)"
                strokeWidth={4}
                strokeLinecap="round"
              />

              {/* Rays from camera lens to top, focus, and bottom of tilted screen */}
              <line
                x1={camX + 8}
                y1={camY}
                x2={lidTop.x}
                y2={lidTop.y}
                stroke="var(--chart-2)"
                strokeOpacity={0.55}
                strokeWidth={1.1}
                strokeDasharray="3 3"
              />
              <line
                x1={camX + 8}
                y1={camY}
                x2={focusX}
                y2={focusY}
                stroke="var(--chart-6)"
                strokeWidth={1.5}
              />
              <line
                x1={camX + 8}
                y1={camY}
                x2={lidBot.x}
                y2={lidBot.y}
                stroke="var(--chart-3)"
                strokeOpacity={0.55}
                strokeWidth={1.1}
                strokeDasharray="3 3"
              />

              {/* Vertical focal plane */}
              <line
                x1={focusX}
                y1={14}
                x2={focusX}
                y2={164}
                stroke="var(--chart-6)"
                strokeWidth={1.25}
                strokeDasharray="4 3"
              />
              <text
                x={Math.min(focusX + 4, 154)}
                y={22}
                fill="var(--chart-6)"
                fontSize={8.5}
                fontWeight={600}
              >
                focal plane
              </text>

              {/* Tilted screen lid */}
              <line
                x1={lidTop.x}
                y1={lidTop.y}
                x2={lidBot.x}
                y2={lidBot.y}
                stroke="var(--fg)"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <text x={152} y={173} fill="var(--fg-muted)" fontSize={8.5}>
                tilted screen
              </text>

              {/* Camera body */}
              <rect
                x={camX - 14}
                y={camY - 9}
                width={20}
                height={18}
                fill="var(--panel)"
                stroke="var(--fg)"
                strokeWidth={1.5}
              />
              <polygon
                points={`${camX + 6},${camY - 5} ${camX + 13},${camY - 9} ${camX + 13},${camY + 9} ${camX + 6},${camY + 5}`}
                fill="var(--accent)"
              />
              <text x={12} y={camY + 23} fill="var(--fg-muted)" fontSize={8.5}>
                camera
              </text>
              <text x={12} y={camY + 34} fill="var(--accent)" fontSize={8.5}>
                f/{fNumber.toFixed(1)}
              </text>

              {/* Focus dot and probe dot on screen */}
              <circle cx={focusX} cy={focusY} r={3.5} fill="var(--chart-6)" />
              <circle
                cx={probeSideX}
                cy={probeSideY}
                r={3.5}
                fill="var(--accent)"
                stroke="var(--panel)"
                strokeWidth={1}
              />

              {/* Signed CoC labels at top and bottom */}
              <text x={188} y={30} fill="var(--chart-2)" fontSize={8.5}>
                {topCoc >= 0 ? `+${topCoc.toFixed(0)}` : topCoc.toFixed(0)}
              </text>
              <text x={115} y={146} fill="var(--chart-3)" fontSize={8.5}>
                {bottomCoc >= 0 ? `+${bottomCoc.toFixed(0)}` : bottomCoc.toFixed(0)}
              </text>
            </svg>
          </div>
          <p className="m-0 text-[11px] leading-snug text-[var(--fg-muted)]">
            Because the screen tilts back, the top sits behind the focal plane (positive{' '}
            <code>.a</code>) and the bottom sits in front of it (negative <code>.a</code>
            ).
          </p>
        </div>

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
              className="block h-auto w-full cursor-crosshair"
              role="img"
              aria-label="Simulated GPU output showing tilted screen depth of field, signed circle of confusion, or Vogel spiral taps"
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                const yInSvg = ((event.clientY - rect.top) / rect.height) * 240
                const nextPct = Math.round(
                  Math.max(8, Math.min(92, ((yInSvg - screenTop) / screenH) * 100)),
                )
                setProbePct(nextPct)
              }}
            >
              <defs>
                <clipPath id="studio-screen-clip">
                  <polygon points="56,22 356,28 378,214 34,208" />
                </clipPath>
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
                    absCoc <= SKIP_COC_THRESHOLD ? 0 : Math.min(5.5, (absCoc - 0.7) * 0.4)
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
              <rect x={0} y={192} width={400} height={48} fill="#1f1712" />

              {/* Laptop lid outline */}
              <polygon
                points="48,15 364,21 386,221 26,215"
                fill="#1a1d24"
                stroke="#4b5563"
                strokeWidth={1.5}
              />

              {/* Clipped screen interior */}
              <g clipPath="url(#studio-screen-clip)">
                {BAND_INDICES.map((idx) => {
                  const yNorm = (idx + 0.5) / BANDS
                  const signedCoc = computeSignedCoc(yNorm, { focusNorm, fNumber })
                  const y0 = screenTop + (idx / BANDS) * screenH
                  const bandH = screenH / BANDS + 1

                  if (view === 'coc') {
                    return (
                      <rect
                        key={idx}
                        x={28}
                        y={y0}
                        width={356}
                        height={bandH}
                        fill={cocBandColor(signedCoc)}
                      />
                    )
                  }

                  return (
                    <g key={idx} clipPath={`url(#studio-band-clip-${idx})`}>
                      <g filter={`url(#studio-band-blur-${idx})`}>
                        <rect
                          x={28}
                          y={screenTop}
                          width={356}
                          height={screenH}
                          fill={filmTone ? '#131722' : '#0f131d'}
                        />
                        {/* Browser chrome bar */}
                        <rect
                          x={28}
                          y={screenTop}
                          width={356}
                          height={20}
                          fill="#1c2230"
                        />
                        <circle cx={72} cy={screenTop + 10} r={3} fill="#ef4444" />
                        <circle cx={82} cy={screenTop + 10} r={3} fill="#f59e0b" />
                        <circle cx={92} cy={screenTop + 10} r={3} fill="#22c55e" />
                        <rect
                          x={144}
                          y={screenTop + 5}
                          width={116}
                          height={10}
                          fill="#2b3346"
                        />

                        <text
                          x={70}
                          y={screenTop + 42}
                          fill="#f3f4f6"
                          fontSize={13}
                          fontWeight={700}
                        >
                          understudy.build / studio
                        </text>
                        <text x={70} y={screenTop + 57} fill="#94a3b8" fontSize={9.5}>
                          Offline GPU renderer · 320 fps · BT.709 NV12
                        </text>

                        {MOCK_CARDS.map((card) => (
                          <g key={card.title}>
                            <rect
                              x={68}
                              y={screenTop + card.y - 12}
                              width={248}
                              height={30}
                              fill="#1a2030"
                            />
                            <rect
                              x={68}
                              y={screenTop + card.y - 12}
                              width={4}
                              height={30}
                              fill={card.accent}
                            />
                            <text
                              x={80}
                              y={screenTop + card.y}
                              fill="#e5e7eb"
                              fontSize={9.5}
                              fontWeight={600}
                            >
                              {card.title}
                            </text>
                            <rect
                              x={80}
                              y={screenTop + card.y + 6}
                              width={card.barWidth}
                              height={5}
                              fill={card.accent}
                              fillOpacity={0.55}
                            />
                          </g>
                        ))}
                      </g>
                    </g>
                  )
                })}

                {/* Focus plane indicator */}
                <line
                  x1={32}
                  y1={focusLineY}
                  x2={382}
                  y2={focusLineY}
                  stroke="#22c55e"
                  strokeWidth={1.25}
                  strokeDasharray="4 4"
                />
                <text
                  x={70}
                  y={focusLineY - 4}
                  fill="#4ade80"
                  fontSize={9}
                  fontWeight={600}
                >
                  FOCUS PLANE (CoC = 0 px)
                </text>

                {view === 'final' && filmTone && (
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
              {view === 'vogel' && (
                <g>
                  <circle
                    cx={probeCanvasX}
                    cy={probeCanvasY}
                    r={probeVisualRadius}
                    fill="rgba(137, 108, 255, 0.14)"
                    stroke="#896cff"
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

              {view !== 'vogel' && (
                <circle
                  cx={probeCanvasX}
                  cy={probeCanvasY}
                  r={4}
                  fill="none"
                  stroke="#896cff"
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
                  <text x={18} y={228} fill="#38bdf8" fontSize={9}>
                    ■ Negative .a = near blur
                  </text>
                  <text x={158} y={228} fill="#4ade80" fontSize={9}>
                    ■ ~0 = sharp (skip)
                  </text>
                  <text x={282} y={228} fill="#fb923c" fontSize={9}>
                    ■ Positive .a = far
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
