import { describe, expect, it } from 'vitest'
import {
  gaussianSmoothing,
  getBBoxCenterX,
  getBoundedBBoxCenterX,
  getCropLeft,
  getKernelWeights,
  getTargetDimensions,
  segmentShowBySimilarity,
} from './camera'

describe('RunwayCamera math', () => {
  it('computes 9:16 portrait dimensions from landscape height', () => {
    expect(getTargetDimensions(1080)).toEqual({ width: 608, height: 1080 })
  })

  it('bounds the horizontal crop center so the 9:16 window stays inside the frame', () => {
    expect(
      getBoundedBBoxCenterX(120, { targetImgWidth: 608, originalImgWidth: 1920 }),
    ).toBe(304)
    expect(
      getBoundedBBoxCenterX(1850, { targetImgWidth: 608, originalImgWidth: 1920 }),
    ).toBe(1616)
    expect(
      getBoundedBBoxCenterX(getBBoxCenterX(800, 1000), {
        targetImgWidth: 608,
        originalImgWidth: 1920,
      }),
    ).toBe(900)
    expect(getCropLeft(900, 608)).toBe(596)
  })

  it('keeps edge values unbiased and reduces frame-to-frame jitter when smoothing', () => {
    const constant = Array.from({ length: 20 }, () => 640)
    const smoothedConstant = gaussianSmoothing(constant, 9, 1.5)
    expect(smoothedConstant[0]).toBeCloseTo(640, 5)
    expect(smoothedConstant.at(-1)).toBeCloseTo(640, 5)

    const jittery = [600, 624, 594, 628, 598, 626, 596, 622, 600]
    const smoothed = gaussianSmoothing(jittery, 9, 1.5)
    const maxRawStep = Math.max(
      ...jittery.slice(1).map((value, idx) => Math.abs(value - jittery[idx])),
    )
    const maxSmoothStep = Math.max(
      ...smoothed.slice(1).map((value, idx) => Math.abs(value - smoothed[idx])),
    )
    expect(maxSmoothStep).toBeLessThan(maxRawStep / 3)
  })

  it('returns raw values when sigma is zero and puts 100% weight at offset 0', () => {
    const input = [400, 420, 410, 440]
    expect(gaussianSmoothing(input, 5, 0)).toEqual(input)

    const weights = getKernelWeights(0, 2)
    expect(weights.find((item) => item.offset === 0)?.percent).toBe(100)
    expect(weights.find((item) => item.offset === 1)?.percent).toBe(0)
  })

  it('splits a timeline wherever consecutive frame similarity drops below threshold', () => {
    const segments = segmentShowBySimilarity([null, 0.94, 0.92, 0.41, 0.95, 0.93, 0.35], {
      threshold: 0.75,
      minFrames: 2,
      fps: 1,
    })

    expect(segments).toEqual([
      { index: 1, startFrame: 0, endFrame: 2, durationSeconds: 3 },
      { index: 2, startFrame: 3, endFrame: 5, durationSeconds: 3 },
    ])
  })
})
