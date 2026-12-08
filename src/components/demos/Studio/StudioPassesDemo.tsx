import { useState } from 'react'

type PassId = 0 | 1 | 2 | 3

type PassSpec = {
  readonly id: PassId
  readonly step: string
  readonly shader: string
  readonly title: string
  readonly input: string
  readonly output: string
  readonly whyItMatters: string
  readonly saving: string
}

const PASSES: ReadonlyArray<PassSpec> = [
  {
    id: 0,
    step: 'Pass 1',
    shader: 'SCENE_WGSL',
    title: 'Pack signed blur into alpha',
    input: 'CameraState + screenshot + HDRI',
    output: '1× Rgba16Float (RGB + signed CoC in .a)',
    whyItMatters:
      'An opaque frame does not need the alpha channel for transparency. Storing signed blur radius in .a deletes a separate depth texture and skips repeated lens math downstream.',
    saving: '−1 full-screen texture',
  },
  {
    id: 1,
    step: 'Pass 2',
    shader: 'DOWNSAMPLE_MIPS_WGSL',
    title: 'Build 5 mip levels in one pass',
    input: 'Mip 0 (1920×1080)',
    output: 'Mips 1..5 (down to 60×33)',
    whyItMatters:
      'Wide blur needs pre-averaged smaller copies (mipmaps) so sparse samples do not shimmer. One compute shader uses fast on-chip shared memory to write all five levels without five round trips to GPU RAM.',
    saving: '5 render passes → 1 dispatch',
  },
  {
    id: 2,
    step: 'Pass 3',
    shader: 'DOF_HALF_WGSL',
    title: 'Half-res Vogel-spiral bokeh',
    input: 'Mip 1..5 + signed CoC',
    output: 'Half-res bokeh (960×540)',
    whyItMatters:
      'Blur carries no sharp edges, so computing it at half width and half height cuts pixel count 4×. Focused pixels exit immediately; blurred pixels spiral 12–28 taps with two multiplies per step (no sin/cos).',
    saving: '4× fewer blur pixels',
  },
  {
    id: 3,
    step: 'Pass 4',
    shader: 'FINISH_PACK_WGSL',
    title: 'Fuse finish + NV12 video pack',
    input: 'Full-res sharp + half-res bokeh + overlay',
    output: 'Packed BT.709 NV12 bytes',
    whyItMatters:
      'Instead of copying 4-byte RGBA pixels off the GPU and converting on the CPU, the final shader applies lens finish and packs 1.5-byte/px NV12 straight for Apple VideoToolbox.',
    saving: '2.67× less readback, 0 CPU convert',
  },
]

const MIP_LEVELS = [
  { level: 'Mip 0', dims: '1920×1080', w: 124, h: 70, x: 18, y: 26, highlight: false },
  { level: 'Mip 1', dims: '960×540', w: 86, h: 48, x: 168, y: 37, highlight: true },
  { level: 'Mip 2', dims: '480×270', w: 60, h: 34, x: 274, y: 44, highlight: true },
  { level: 'Mip 3', dims: '240×135', w: 42, h: 24, x: 350, y: 49, highlight: true },
  { level: 'Mip 4', dims: '120×67', w: 30, h: 17, x: 406, y: 52, highlight: true },
  { level: 'Mip 5', dims: '60×33', w: 22, h: 13, x: 450, y: 54, highlight: true },
] as const

const VOGEL_PREVIEW_TAPS = [
  { cx: 368, cy: 66 },
  { cx: 356, cy: 76 },
  { cx: 379, cy: 84 },
  { cx: 362, cy: 52 },
  { cx: 386, cy: 62 },
  { cx: 346, cy: 65 },
  { cx: 366, cy: 94 },
  { cx: 394, cy: 76 },
  { cx: 350, cy: 90 },
  { cx: 376, cy: 46 },
  { cx: 340, cy: 78 },
  { cx: 388, cy: 92 },
] as const

function Pass1Diagram() {
  return (
    <svg
      viewBox="0 0 520 156"
      className="block h-auto w-full"
      role="img"
      aria-label="Comparison showing a traditional two-texture color plus depth setup versus studio packing signed circle of confusion into the alpha channel of one Rgba16Float texture"
    >
      {/* Left: Traditional 2 textures */}
      <text x={14} y={18} fill="var(--fg-muted)" fontSize={10} fontWeight={600}>
        TYPICAL RENDERER (2 TEXTURES)
      </text>
      <rect
        x={14}
        y={28}
        width={188}
        height={44}
        fill="var(--panel)"
        stroke="var(--line-strong)"
        strokeWidth={1}
      />
      <text x={24} y={46} fill="var(--fg)" fontSize={10.5} fontWeight={600}>
        scene_color (RGB + unused A)
      </text>
      <text x={24} y={62} fill="var(--fg-muted)" fontSize={9.5}>
        [ R, G, B, 1.0 ] (alpha wasted)
      </text>

      <rect
        x={14}
        y={82}
        width={188}
        height={44}
        fill="var(--panel)"
        stroke="var(--chart-4)"
        strokeDasharray="4 3"
        strokeWidth={1}
      />
      <text x={24} y={100} fill="var(--chart-4)" fontSize={10.5} fontWeight={600}>
        scene_depth (2nd full texture)
      </text>
      <text x={24} y={116} fill="var(--fg-muted)" fontSize={9.5}>
        extra write + extra read + CoC math
      </text>

      {/* Arrow */}
      <line x1={212} y1={78} x2={244} y2={78} stroke="var(--accent)" strokeWidth={1.5} />
      <polygon points="244,74 252,78 244,82" fill="var(--accent)" />

      {/* Right: studio packed 1 texture */}
      <text x={264} y={18} fill="var(--accent)" fontSize={10} fontWeight={600}>
        STUDIO: 1 TEXTURE (Rgba16Float)
      </text>
      <rect
        x={264}
        y={28}
        width={242}
        height={98}
        fill="var(--panel)"
        stroke="var(--accent)"
        strokeWidth={1.5}
      />
      <text x={276} y={47} fill="var(--fg)" fontSize={10.5} fontWeight={600}>
        One pixel in scene_col:
      </text>

      {/* 4 channel boxes */}
      {(
        [
          { ch: 'R', sub: 'linear', x: 276, w: 40, color: 'var(--chart-4)' },
          { ch: 'G', sub: 'linear', x: 320, w: 40, color: 'var(--chart-6)' },
          { ch: 'B', sub: 'linear', x: 364, w: 40, color: 'var(--chart-1)' },
          { ch: 'A = CoC', sub: 'signed px', x: 408, w: 86, color: 'var(--accent)' },
        ] as const
      ).map((slot) => (
        <g key={slot.ch}>
          <rect
            x={slot.x}
            y={56}
            width={slot.w}
            height={38}
            fill="var(--panel-2)"
            stroke={slot.color}
            strokeWidth={1.25}
          />
          <text
            x={slot.x + slot.w / 2}
            y={73}
            textAnchor="middle"
            fill={slot.color}
            fontSize={10}
            fontWeight={700}
          >
            {slot.ch}
          </text>
          <text
            x={slot.x + slot.w / 2}
            y={87}
            textAnchor="middle"
            fill="var(--fg-muted)"
            fontSize={8.5}
          >
            {slot.sub}
          </text>
        </g>
      ))}

      <text x={276} y={114} fill="var(--chart-3)" fontSize={9}>
        − near blur
      </text>
      <text x={350} y={114} fill="var(--chart-6)" fontSize={9}>
        0 = sharp
      </text>
      <text x={422} y={114} fill="var(--chart-2)" fontSize={9}>
        + far blur
      </text>

      <text x={14} y={146} fill="var(--fg-muted)" fontSize={9.5}>
        Every pixel carries both its color and how many pixels wide its blur disc should
        be.
      </text>
    </svg>
  )
}

function Pass2Diagram() {
  return (
    <svg
      viewBox="0 0 520 156"
      className="block h-auto w-full"
      role="img"
      aria-label="Single compute dispatch generating mipmap levels 1 through 5 from mip 0 using on-chip shared memory"
    >
      <text x={18} y={17} fill="var(--fg-muted)" fontSize={10} fontWeight={600}>
        INPUT (VRAM)
      </text>
      <text x={168} y={17} fill="var(--accent)" fontSize={10} fontWeight={600}>
        GENERATED IN ONE SHARED-MEMORY COMPUTE DISPATCH
      </text>

      {/* Shared memory enclosure around mips 1..5 */}
      <rect
        x={158}
        y={24}
        width={338}
        height={98}
        fill="var(--panel)"
        stroke="var(--accent)"
        strokeDasharray="4 3"
        strokeWidth={1.25}
      />

      {MIP_LEVELS.map((mip, idx) => (
        <g key={mip.level}>
          {idx > 0 && (
            <line
              x1={MIP_LEVELS[idx - 1].x + MIP_LEVELS[idx - 1].w + 2}
              y1={61}
              x2={mip.x - 4}
              y2={61}
              stroke="var(--fg-muted)"
              strokeWidth={1}
            />
          )}
          <rect
            x={mip.x}
            y={mip.y}
            width={mip.w}
            height={mip.h}
            fill={mip.highlight ? 'var(--panel-2)' : 'var(--panel)'}
            stroke={mip.highlight ? 'var(--chart-6)' : 'var(--line-strong)'}
            strokeWidth={1.25}
          />
          {/* Mini mock lines inside larger mips */}
          {mip.w >= 60 && (
            <>
              <rect
                x={mip.x + 6}
                y={mip.y + 8}
                width={mip.w * 0.55}
                height={4}
                fill="var(--fg-muted)"
                fillOpacity={0.5}
              />
              <rect
                x={mip.x + 6}
                y={mip.y + 16}
                width={mip.w * 0.72}
                height={3}
                fill="var(--fg-faint)"
                fillOpacity={0.4}
              />
            </>
          )}
          <text
            x={mip.x + mip.w / 2}
            y={105}
            textAnchor="middle"
            fill={mip.highlight ? 'var(--fg)' : 'var(--fg-muted)'}
            fontSize={9.5}
            fontWeight={600}
          >
            {mip.level}
          </text>
          <text
            x={mip.x + mip.w / 2}
            y={116}
            textAnchor="middle"
            fill="var(--fg-muted)"
            fontSize={8.5}
          >
            {mip.dims}
          </text>
        </g>
      ))}

      <text x={18} y={144} fill="var(--fg-muted)" fontSize={9.5}>
        Wide blur reads higher mips (pre-averaged neighbors) so sparse taps never shimmer
        or alias.
      </text>
    </svg>
  )
}

function Pass3Diagram() {
  return (
    <svg
      viewBox="0 0 520 156"
      className="block h-auto w-full"
      role="img"
      aria-label="Half-resolution depth of field pass skipping sharp center pixels and using a 12 to 28 tap golden-angle Vogel spiral on blurred areas"
    >
      {/* Left: Half-res frame with 3 CoC zones */}
      <text x={16} y={18} fill="var(--fg-muted)" fontSize={10} fontWeight={600}>
        HALF-RES GRID (960×540 = 4× FEWER PIXELS)
      </text>
      <rect
        x={16}
        y={26}
        width={230}
        height={102}
        fill="var(--panel)"
        stroke="var(--line-strong)"
        strokeWidth={1.25}
      />

      {/* Far blur zone */}
      <rect
        x={18}
        y={28}
        width={226}
        height={30}
        fill="var(--chart-2)"
        fillOpacity={0.18}
      />
      <text x={28} y={47} fill="var(--chart-2)" fontSize={9.5} fontWeight={600}>
        Far blur (|CoC| ≥ 4.5 px) → 20–28 taps
      </text>

      {/* Sharp center band */}
      <rect
        x={18}
        y={58}
        width={226}
        height={36}
        fill="var(--chart-6)"
        fillOpacity={0.16}
      />
      <text x={28} y={74} fill="var(--chart-6)" fontSize={9.5} fontWeight={700}>
        In focus (|CoC| ≤ 0.70 px)
      </text>
      <text x={28} y={87} fill="var(--fg-muted)" fontSize={9}>
        early exit: 0 taps, keep sharp full-res
      </text>

      {/* Near blur zone */}
      <rect
        x={18}
        y={94}
        width={226}
        height={32}
        fill="var(--chart-3)"
        fillOpacity={0.18}
      />
      <text x={28} y={114} fill="var(--chart-3)" fontSize={9.5} fontWeight={600}>
        Near blur (foreground) → 12–28 taps
      </text>

      {/* Arrow */}
      <line x1={256} y1={76} x2={284} y2={76} stroke="var(--accent)" strokeWidth={1.5} />
      <polygon points="284,72 292,76 284,80" fill="var(--accent)" />

      {/* Right: Vogel spiral zoom */}
      <text x={304} y={18} fill="var(--accent)" fontSize={10} fontWeight={600}>
        TRIG-FREE VOGEL SPIRAL
      </text>
      <rect
        x={304}
        y={26}
        width={200}
        height={102}
        fill="var(--panel)"
        stroke="var(--accent)"
        strokeWidth={1.25}
      />

      <circle
        cx={368}
        cy={72}
        r={34}
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth={1}
        strokeDasharray="3 3"
      />
      {VOGEL_PREVIEW_TAPS.map((tap, idx) => (
        <circle
          key={idx}
          cx={tap.cx}
          cy={tap.cy}
          r={2.4}
          fill={idx < 4 ? 'var(--chart-2)' : 'var(--chart-6)'}
        />
      ))}
      <circle cx={368} cy={72} r={3} fill="var(--fg)" />

      <text x={412} y={56} fill="var(--fg)" fontSize={9.5} fontWeight={600}>
        Golden angle
      </text>
      <text x={412} y={70} fill="var(--fg-muted)" fontSize={9}>
        12 / 20 / 28 taps
      </text>
      <text x={412} y={84} fill="var(--fg-muted)" fontSize={9}>
        2 multiplies/tap
      </text>
      <text x={412} y={98} fill="var(--chart-6)" fontSize={9}>
        no sin() / cos()
      </text>

      <text x={16} y={146} fill="var(--fg-muted)" fontSize={9.5}>
        Sharp UI text stays crisp at 1080p while out-of-focus regions blend smoothly from
        half-res.
      </text>
    </svg>
  )
}

function Pass4Diagram() {
  return (
    <svg
      viewBox="0 0 520 156"
      className="block h-auto w-full"
      role="img"
      aria-label="Fused finishing shader combining sharp pixels, bokeh, lens finish, sRGB overlay, and packing 2x2 RGBA blocks into 6-byte NV12 for VideoToolbox"
    >
      {/* Top fused pipeline strip */}
      <text x={14} y={16} fill="var(--accent)" fontSize={10} fontWeight={600}>
        ALL INSIDE ONE COMPUTE SHADER (NO INTERMEDIATE FINAL TEXTURE)
      </text>
      {(
        [
          { x: 14, w: 108, title: '1. Composite', sub: 'sharp + DoF' },
          { x: 136, w: 118, title: '2. Film finish', sub: 'CA, tone, grain' },
          { x: 268, w: 106, title: '3. Overlay', sub: 'sRGB titles' },
          { x: 388, w: 118, title: '4. Pack NV12', sub: 'BT.709 bytes' },
        ] as const
      ).map((box, idx) => (
        <g key={box.title}>
          <rect
            x={box.x}
            y={24}
            width={box.w}
            height={36}
            fill="var(--panel)"
            stroke={idx === 3 ? 'var(--accent)' : 'var(--line-strong)'}
            strokeWidth={idx === 3 ? 1.5 : 1}
          />
          <text x={box.x + 8} y={39} fill="var(--fg)" fontSize={9.5} fontWeight={600}>
            {box.title}
          </text>
          <text x={box.x + 8} y={52} fill="var(--fg-muted)" fontSize={8.5}>
            {box.sub}
          </text>
          {idx < 3 && (
            <line
              x1={box.x + box.w + 2}
              y1={42}
              x2={box.x + box.w + 12}
              y2={42}
              stroke="var(--fg-muted)"
              strokeWidth={1.25}
            />
          )}
        </g>
      ))}

      {/* Bottom 2x2 pixel block comparison: RGBA (16 bytes) vs NV12 (6 bytes) */}
      <text x={14} y={80} fill="var(--fg-muted)" fontSize={9.5} fontWeight={600}>
        2×2 PIXEL BLOCK AS RGBA8: 16 BYTES
      </text>
      {[0, 1, 2, 3].map((px) => (
        <g key={px}>
          <rect
            x={14 + px * 54}
            y={88}
            width={50}
            height={34}
            fill="var(--panel)"
            stroke="var(--line-strong)"
            strokeWidth={1}
          />
          <text
            x={39 + px * 54}
            y={103}
            textAnchor="middle"
            fill="var(--fg)"
            fontSize={9}
            fontWeight={600}
          >
            RGBA
          </text>
          <text
            x={39 + px * 54}
            y={115}
            textAnchor="middle"
            fill="var(--fg-muted)"
            fontSize={8.5}
          >
            4 bytes
          </text>
        </g>
      ))}

      <line
        x1={236}
        y1={105}
        x2={260}
        y2={105}
        stroke="var(--accent)"
        strokeWidth={1.5}
      />
      <polygon points="260,101 268,105 260,109" fill="var(--accent)" />

      <text x={276} y={80} fill="var(--chart-6)" fontSize={9.5} fontWeight={600}>
        SAME 2×2 BLOCK AS NV12: 6 BYTES (2.67× SMALLER)
      </text>
      {[0, 1, 2, 3].map((yIdx) => (
        <g key={yIdx}>
          <rect
            x={276 + yIdx * 34}
            y={88}
            width={30}
            height={34}
            fill="var(--panel)"
            stroke="var(--chart-1)"
            strokeWidth={1.25}
          />
          <text
            x={291 + yIdx * 34}
            y={103}
            textAnchor="middle"
            fill="var(--chart-1)"
            fontSize={9.5}
            fontWeight={700}
          >
            Y{yIdx}
          </text>
          <text
            x={291 + yIdx * 34}
            y={115}
            textAnchor="middle"
            fill="var(--fg-muted)"
            fontSize={8}
          >
            luma
          </text>
        </g>
      ))}

      <rect
        x={420}
        y={88}
        width={86}
        height={34}
        fill="var(--panel)"
        stroke="var(--chart-6)"
        strokeWidth={1.25}
      />
      <text
        x={463}
        y={103}
        textAnchor="middle"
        fill="var(--chart-6)"
        fontSize={9.5}
        fontWeight={700}
      >
        U + V (shared)
      </text>
      <text x={463} y={115} textAnchor="middle" fill="var(--fg-muted)" fontSize={8}>
        2 bytes total
      </text>

      <text x={14} y={146} fill="var(--fg-muted)" fontSize={9.5}>
        Human eyes track brightness (Y) sharply and color (UV) loosely; VideoToolbox
        encodes NV12 natively.
      </text>
    </svg>
  )
}

export function StudioPassesDemo() {
  const [activeId, setActiveId] = useState<PassId>(0)
  const active = PASSES[activeId]

  const goPrev = () =>
    setActiveId((current) => (current === 0 ? 3 : ((current - 1) as PassId)))
  const goNext = () =>
    setActiveId((current) => (current === 3 ? 0 : ((current + 1) as PassId)))

  return (
    <figure className="not-prose border-line-strong bg-panel text-fg my-8 border font-mono text-xs">
      {/* Pass selector bar */}
      <div className="border-line bg-panel-2 flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <div
          className="flex flex-wrap items-center gap-1"
          role="group"
          aria-label="GPU render passes"
        >
          {PASSES.map((pass) => (
            <button
              key={pass.id}
              type="button"
              aria-pressed={activeId === pass.id}
              onClick={() => setActiveId(pass.id)}
              className={
                activeId === pass.id
                  ? 'border-accent bg-accent text-accent-ink cursor-pointer border px-2 py-1 text-xs font-semibold'
                  : 'border-line-strong bg-panel text-muted hover:text-fg cursor-pointer border px-2 py-1 text-xs'
              }
            >
              {pass.step}: {pass.title.split(' ').slice(0, 2).join(' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goPrev}
            className="border-line-strong bg-panel text-muted hover:text-fg cursor-pointer border px-2 py-1 text-xs"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={goNext}
            className="border-line-strong bg-panel text-muted hover:text-fg cursor-pointer border px-2 py-1 text-xs"
          >
            Next
          </button>
        </div>
      </div>

      {/* Header row for active pass */}
      <div className="border-line flex flex-wrap items-baseline justify-between gap-2 border-b px-3 py-2.5">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-fg font-semibold">
            {active.step} · {active.title}
          </span>
          <code className="text-muted text-xs">{active.shader}</code>
        </div>
        <span className="border-line-strong bg-panel-2 text-fg border px-2 py-0.5 text-xs font-semibold">
          {active.saving}
        </span>
      </div>

      {/* Visual diagram */}
      <div className="bg-panel-2 p-3">
        {activeId === 0 && <Pass1Diagram />}
        {activeId === 1 && <Pass2Diagram />}
        {activeId === 2 && <Pass3Diagram />}
        {activeId === 3 && <Pass4Diagram />}
      </div>

      {/* Input / Output / Plain-English explanation */}
      <div className="border-line grid grid-cols-1 gap-2 border-t px-3 py-2.5 sm:grid-cols-2">
        <div>
          <span className="text-muted">In: </span>
          <span className="text-fg">{active.input}</span>
        </div>
        <div>
          <span className="text-muted">Out: </span>
          <span className="text-fg">{active.output}</span>
        </div>
        <p className="text-muted m-0 sm:col-span-2">{active.whyItMatters}</p>
      </div>
    </figure>
  )
}
