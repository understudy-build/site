export interface ImageDimensions {
  targetImgWidth: number
  originalImgWidth: number
}

export function getBBoxCenterX(xMin: number, xMax: number): number {
  const width = xMax - xMin
  return xMin + width / 2
}

export function getBoundedBBoxCenterX(
  defaultCenterX: number,
  { targetImgWidth, originalImgWidth }: ImageDimensions,
): number {
  const halfTargetWidth = Math.round(targetImgWidth / 2)
  const minCenter = halfTargetWidth
  const maxCenter = Math.max(minCenter, originalImgWidth - halfTargetWidth)
  return Math.min(Math.max(defaultCenterX, minCenter), maxCenter)
}

export function getCropLeft(centerX: number, targetImgWidth: number): number {
  return Math.max(0, Math.floor(centerX - targetImgWidth / 2))
}

export function getTargetDimensions(height: number, aspectRatio = 9 / 16) {
  return {
    width: Math.round(height * aspectRatio),
    height,
  }
}

export function gaussianKernel(size: number, sigma = 1.0): number[] {
  const length = Math.max(1, Math.floor(size))
  const kernel: number[] = []
  const mean = (length - 1) / 2
  let sum = 0
  for (let i = 0; i < length; i++) {
    kernel[i] = Math.exp(-0.5 * Math.pow((i - mean) / sigma, 2))
    sum += kernel[i]
  }
  return kernel.map((x) => x / sum)
}

export function gaussianSmoothing(
  data: number[],
  kernelSize = Math.max(1, Math.floor(data.length / 5)),
  sigma = 1.5,
): number[] {
  if (data.length === 0) return []
  if (sigma <= 0.05) return [...data]

  const kernel = gaussianKernel(kernelSize, sigma)
  const half = Math.floor(kernel.length / 2)
  const smoothed: number[] = []

  for (let i = 0; i < data.length; i++) {
    let value = 0
    let weightSum = 0
    for (let j = 0; j < kernel.length; j++) {
      const k = i + j - half
      if (k >= 0 && k < data.length) {
        value += data[k] * kernel[j]
        weightSum += kernel[j]
      }
    }
    smoothed.push(value / weightSum)
  }

  return smoothed
}

export interface KernelWeight {
  offset: number
  label: string
  percent: number
}

export function getKernelWeights(sigma: number, radius = 5): KernelWeight[] {
  const offsets = Array.from({ length: radius * 2 + 1 }, (_, i) => i - radius)
  if (sigma <= 0.05) {
    return offsets.map((offset) => ({
      offset,
      label: offset > 0 ? `+${offset}` : `${offset}`,
      percent: offset === 0 ? 100 : 0,
    }))
  }

  const raw = offsets.map((offset) => Math.exp(-0.5 * Math.pow(offset / sigma, 2)))
  const sum = raw.reduce((acc, value) => acc + value, 0)
  return offsets.map((offset, idx) => ({
    offset,
    label: offset > 0 ? `+${offset}` : `${offset}`,
    percent: Math.round((raw[idx] / sum) * 1000) / 10,
  }))
}

export interface TimelineCutSegment {
  index: number
  startFrame: number
  endFrame: number
  durationSeconds: number
}

export function segmentShowBySimilarity(
  similarities: ReadonlyArray<number | null>,
  options: { threshold: number; minFrames?: number; fps?: number },
): TimelineCutSegment[] {
  const { threshold, minFrames = 2, fps = 1 } = options
  if (similarities.length === 0) return []

  const segments: TimelineCutSegment[] = []
  let start = 0

  for (let i = 1; i < similarities.length; i++) {
    const similarity = similarities[i]
    if (similarity !== null && similarity < threshold) {
      if (i - start >= minFrames) {
        segments.push({
          index: segments.length + 1,
          startFrame: start,
          endFrame: i - 1,
          durationSeconds: Math.round(((i - start) / fps) * 10) / 10,
        })
      }
      start = i
    }
  }

  if (similarities.length - start >= minFrames) {
    segments.push({
      index: segments.length + 1,
      startFrame: start,
      endFrame: similarities.length - 1,
      durationSeconds: Math.round(((similarities.length - start) / fps) * 10) / 10,
    })
  }

  return segments
}
