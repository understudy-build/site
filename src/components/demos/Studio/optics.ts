// Pure camera, bokeh, and staging-ring models mirrored from studio's shaders and PostChain.

export const GA_COS = -0.73736888
export const GA_SIN = 0.67549029
export const SKIP_COC_THRESHOLD = 0.7
export const RING_SLOTS = 4

export type BufferView = 'final' | 'coc' | 'vogel'

export type VogelTap = {
  readonly index: number
  readonly dx: number
  readonly dy: number
  readonly radius: number
}

export type Lens = { readonly focusNorm: number; readonly fNumber: number }

function blurPerScreen(fNumber: number) {
  return (22 / fNumber) * 1.4
}

export function sharpRows({ focusNorm, fNumber }: Lens) {
  const reach = SKIP_COC_THRESHOLD / blurPerScreen(fNumber)
  return [Math.max(0, focusNorm - reach), Math.min(1, focusNorm + reach)] as const
}

/**
 * Signed circle of confusion (in pixels) along a tilted screen plane.
 * Negative values are closer than the focal plane (near/bottom); positive values
 * are farther than the focal plane (far/top). Matches `scene_col.a` in `SCENE_WGSL`.
 */
export function computeSignedCoc(yNorm: number, options: Lens): number {
  const depthDelta = options.focusNorm - yNorm
  // Keep exact threshold hits (e.g. 5% at f/2.2) on the inclusive side of 0.7 px.
  return +(depthDelta * blurPerScreen(options.fNumber)).toFixed(10)
}

/**
 * Adaptive tap count from `DOF_HALF_WGSL`:
 * skips sharp pixels (`<= 0.70`), otherwise selects 12, 20, or 28 taps.
 */
export function selectVogelTapCount(absCoc: number): 0 | 12 | 20 | 28 {
  if (absCoc <= SKIP_COC_THRESHOLD) return 0
  if (absCoc >= 14) return 28
  if (absCoc >= 4.5) return 20
  return 12
}

/**
 * Generates golden-angle Vogel spiral offsets using two multiplies per tap
 * instead of per-tap `cos`/`sin`, matching `DOF_HALF_WGSL`.
 */
export function generateVogelSpiral(
  absCoc: number,
  visualScale = 3.2,
): ReadonlyArray<VogelTap> {
  const count = selectVogelTapCount(absCoc)
  if (count === 0) return []

  const maxRadius = Math.max(8, absCoc * visualScale)
  const rStep = maxRadius / Math.sqrt(count)
  const taps: VogelTap[] = []
  let dirX = 1
  let dirY = 0

  for (let i = 1; i <= count; i += 1) {
    const nextX = dirX * GA_COS - dirY * GA_SIN
    const nextY = dirX * GA_SIN + dirY * GA_COS
    dirX = nextX
    dirY = nextY
    const radius = Math.sqrt(i - 0.5) * rStep
    taps.push({
      index: i,
      dx: dirX * radius,
      dy: dirY * radius,
      radius,
    })
  }
  return taps
}

export type RingSlotState = {
  readonly slot: number
  readonly frame: number | null
  readonly stage: 'free' | 'queued' | 'gpu-copy' | 'cpu-map' | 'encoded'
}

export type PipelineTickSnapshot = {
  readonly tick: number
  readonly naiveCompleted: number
  readonly naiveActiveStage: 0 | 1 | 2 | 3
  readonly naiveFrame: number
  readonly studioCompleted: number
  readonly studioLanes: {
    readonly cpuPrep: number
    readonly gpuPass: number | null
    readonly mapPipe: number | null
    readonly encode: number | null
  }
  readonly slots: ReadonlyArray<RingSlotState>
}

/**
 * Models one tick of a synchronous 4-step pipeline versus `PostChain`'s
 * 4-slot overlapped staging ring (`RING_SLOTS = 4`).
 */
export function computePipelineTick(tick: number): PipelineTickSnapshot {
  const safeTick = Math.max(0, Math.floor(tick))
  const naiveFrame = Math.floor(safeTick / 4)
  const naiveActiveStage = (safeTick % 4) as 0 | 1 | 2 | 3

  const cpuPrep = safeTick
  const gpuPass = safeTick >= 1 ? safeTick - 1 : null
  const mapPipe = safeTick >= 2 ? safeTick - 2 : null
  const encode = safeTick >= 3 ? safeTick - 3 : null
  const studioCompleted = Math.max(0, safeTick - 2)

  const inFlight: ReadonlyArray<{ frame: number | null; stage: RingSlotState['stage'] }> =
    [
      { frame: cpuPrep, stage: 'queued' },
      { frame: gpuPass, stage: 'gpu-copy' },
      { frame: mapPipe, stage: 'cpu-map' },
      { frame: encode, stage: 'encoded' },
    ]

  const slots: RingSlotState[] = Array.from({ length: RING_SLOTS }, (_, slot) => {
    const match = inFlight.find(
      (entry) => entry.frame !== null && entry.frame % RING_SLOTS === slot,
    )
    if (!match || match.frame === null) {
      return { slot, frame: null, stage: 'free' }
    }
    return { slot, frame: match.frame, stage: match.stage }
  })

  return {
    tick: safeTick,
    naiveCompleted: naiveFrame,
    naiveActiveStage,
    naiveFrame,
    studioCompleted,
    studioLanes: { cpuPrep, gpuPass, mapPipe, encode },
    slots,
  }
}
