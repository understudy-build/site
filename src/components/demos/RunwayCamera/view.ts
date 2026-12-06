import type { MouseEvent } from 'react'

export function spriteTileStyle(
  index: number,
  options: { spriteUrl: string; cols: number; rows: number },
) {
  const { spriteUrl, cols, rows } = options
  const col = index % cols
  const row = Math.floor(index / cols)
  return {
    backgroundImage: `url(${spriteUrl})`,
    backgroundSize: `${cols * 100}% ${rows * 100}%`,
    backgroundPosition: `${(col / (cols - 1)) * 100}% ${(row / (rows - 1)) * 100}%`,
    backgroundRepeat: 'no-repeat' as const,
  }
}

export function indexFromSvgClick(
  event: MouseEvent<SVGSVGElement>,
  options: { chartW: number; padL: number; plotW: number; maxIndex: number },
): number {
  const { chartW, padL, plotW, maxIndex } = options
  const rect = event.currentTarget.getBoundingClientRect()
  const relX = ((event.clientX - rect.left) / rect.width) * chartW
  const ratio = Math.min(Math.max((relX - padL) / plotW, 0), 1)
  return Math.round(ratio * maxIndex)
}
