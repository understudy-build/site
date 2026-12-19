import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useHydrated } from '~/hooks/useHydrated'
import { Bokeh, Packed, Stage, Textures } from './PassDrawing'
import { computeSignedCoc, selectVogelTapCount } from './optics'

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
    step: 'Scene',
    shader: 'SCENE_WGSL',
    title: 'Pack signed blur into alpha',
    input: 'CameraState + screenshot + HDRI',
    output: 'RGBA16Float with signed blur in alpha',
    whyItMatters:
      'Store signed blur in the spare alpha channel of each opaque pixel. Later passes can read it directly.',
    saving: '−1 full-screen texture',
  },
  {
    id: 1,
    step: 'Mips',
    shader: 'DOWNSAMPLE_MIPS_WGSL',
    title: 'Build 5 mip levels in one pass',
    input: 'Mip 0 (1920×1080)',
    output: 'Mips 1–5 (down to 60×33)',
    whyItMatters:
      'Pre-averaged copies prevent shimmer in wide blurs. One compute shader builds all five levels in shared memory.',
    saving: '5 render passes → 1 dispatch',
  },
  {
    id: 2,
    step: 'Bokeh',
    shader: 'DOF_HALF_WGSL',
    title: 'Half-res Vogel-spiral bokeh',
    input: 'Mips 1–5 + signed blur',
    output: 'Half-res bokeh (960×540)',
    whyItMatters:
      'Run the blur at half width and height. Skip sharp pixels and spend more samples on wider blurs.',
    saving: '4× fewer blur pixels',
  },
  {
    id: 3,
    step: 'Pack',
    shader: 'FINISH_PACK_WGSL',
    title: 'Fuse finish + NV12 video pack',
    input: 'Full-res sharp + half-res bokeh + overlay',
    output: 'Packed BT.709 NV12 bytes',
    whyItMatters:
      'The final shader applies the film treatment and packs 1.5 bytes per pixel for the encoder.',
    saving: '2.67× less readback, 0 CPU convert',
  },
]

function Adjust({
  label,
  value,
  max,
  unit,
  set,
}: {
  label: string
  value: number
  max: number
  unit?: string
  set: (value: number) => void
}) {
  const hydrated = useHydrated()
  return (
    hydrated && (
      <label className="flex items-center gap-3">
        {label}
        <input
          type="range"
          min={0}
          max={max}
          aria-valuetext={unit}
          value={value}
          onChange={(event) => set(event.target.valueAsNumber)}
          className="accent-accent h-7 min-w-0 flex-1 cursor-ew-resize"
        />
      </label>
    )
  )
}

function Inspect({ pass }: { pass: PassId }) {
  const [angle, turn] = useState(328)
  const [row, probe] = useState(70)
  const [spread, explode] = useState(100)
  const [level, select] = useState(1)
  const [tenths, resize] = useState(150)
  const radius = tenths / 10
  const samples = selectVogelTapCount(radius)
  const coc = computeSignedCoc(row / 100, { focusNorm: 0.5, fNumber: 2.8 })
  const width = 1920 >> level,
    height = 1080 >> level
  const readings = [
    {
      name: 'Signed blur',
      value: coc.toFixed(2) + ' px',
      detail:
        'The white line probes row ' + row + '%. The dashed line marks focus at 50%.',
    },
    {
      name: 'Level ' + level,
      value: width + ' × ' + height,
      detail:
        (width * height).toLocaleString('en-US') +
        ' pixels. Each new level halves both dimensions and rounds down.',
    },
    {
      name: 'Blur radius',
      value: radius.toFixed(1) + ' px',
      detail:
        samples === 0
          ? 'In focus. The shader keeps the original pixel and skips sampling.'
          : samples +
            ' samples. Each step turns by the golden angle, spreading taps across the disc.',
    },
    {
      name: 'Per 2 × 2 block',
      value: '16 → 6 bytes',
      detail:
        'Four luma values share one U and V pair. The gold cells show the same patch on both planes.',
    },
  ]
  const { name, value, detail } = readings[pass]
  const reduced = useReducedMotion()
  const hydrated = useHydrated()
  return (
    <div className="grid items-center bg-[radial-gradient(ellipse_at_33%_49%,#232327,#121214_69%)] text-[#f4f0e9] @[36rem]:grid-cols-[65%_35%]">
      <motion.div
        key={pass}
        initial={hydrated && !reduced ? { opacity: 0.3, y: 7 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26 }}
      >
        {pass === 2 ? (
          <Stage
            gesture="radius"
            description={value + ' · ' + samples + ' samples'}
            value={tenths}
            onChange={resize}
          >
            <Bokeh radius={radius} />
          </Stage>
        ) : (
          <Stage
            gesture="rotate"
            description={angle + '° · ' + name + ' · ' + value}
            value={angle}
            onChange={turn}
          >
            {pass === 3 ? (
              <Packed angle={angle} />
            ) : (
              <Textures
                angle={angle}
                layers={
                  pass === 0 ? { kind: 'scene', row } : { kind: 'mip', level, spread }
                }
              />
            )}
          </Stage>
        )}
      </motion.div>
      <div className="space-y-3 border-t border-[#3b3b40] p-4 leading-relaxed @[36rem]:border-t-0 @[36rem]:border-l @[44rem]:p-6">
        <div>
          <div className="text-[11px] tracking-wider text-[#efcf97] uppercase">
            {name}
          </div>
          <output className="block text-lg tabular-nums @[44rem]:text-2xl">
            {value}
          </output>
        </div>
        {pass === 0 && (
          <Adjust label="Row" unit={row + '%'} value={row} max={100} set={probe} />
        )}
        {pass === 1 && (
          <>
            <Adjust label="Level" value={level} max={5} set={select} />
            <Adjust
              label="Explode"
              unit={spread + '%'}
              value={spread}
              max={100}
              set={explode}
            />
          </>
        )}
        {pass === 2 && (
          <Adjust label="Radius" unit={value} value={tenths} max={180} set={resize} />
        )}
        <p className="text-[#c2bfbb]">{detail}</p>
      </div>
    </div>
  )
}

export function StudioPassesDemo() {
  const [pass, select] = useState<PassId>(0)
  const active = PASSES[pass]
  const hydrated = useHydrated()
  return (
    <figure
      id="gpu-passes"
      aria-label="Four GPU render passes"
      className="not-prose border-line-strong bg-panel text-fg @container my-8 scroll-mt-20 border font-mono text-xs"
    >
      {hydrated && (
        <div
          className="grid grid-cols-4 border-b border-[#39393e] bg-[#121214] text-[#c2bfbb]"
          role="group"
          aria-label="GPU render passes"
        >
          {PASSES.map(({ id, step }) => (
            <button
              type="button"
              key={id}
              onClick={() => select(id)}
              aria-pressed={id === pass}
              className="aria-pressed:border-accent flex cursor-pointer flex-col items-center justify-center gap-1 border-b-2 border-transparent py-3 hover:text-white aria-pressed:text-[color:var(--accent-on-dark)] @[27rem]:flex-row @[27rem]:gap-3"
            >
              <span className="text-[10px] opacity-80">0{id + 1}</span>
              {step}
            </button>
          ))}
        </div>
      )}
      <Inspect pass={pass} />
      <div className="space-y-2 px-4 py-4 leading-relaxed @[36rem]:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-sm">{active.title}</strong>
          <code className="text-muted text-[11px]">{active.shader}</code>
        </div>
        <div className="text-muted text-[11px] leading-relaxed">
          {active.input} → {active.output}
        </div>
        <p>{active.whyItMatters}</p>
        <div className="border-line flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <span>{active.saving}</span>
          {hydrated && (
            <button
              type="button"
              className="text-accent min-h-9 cursor-pointer py-1 hover:underline"
              onClick={() => select(PASSES[(pass + 1) % PASSES.length].id)}
            >
              Next <span aria-hidden>→</span>
            </button>
          )}
        </div>
      </div>
    </figure>
  )
}
