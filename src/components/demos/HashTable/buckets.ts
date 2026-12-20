import type { Point } from '@understudy-build/figure'

export const size = 64
const entries = [
  ['art', 42],
  ['rat', 17],
  ['dog', 8],
] as const

// Match hashingFn in the article, including UTF-16 code units.
export function hash(key: string) {
  let sum = 0
  for (let i = 0; i < key.length; i++) sum += key.charCodeAt(i)
  return { sum, index: (3 * sum) % size }
}

export const buckets = Array.from({ length: size }, (_, i) =>
  entries.filter(([key]) => hash(key).index === i),
)
export function cell(index: number): Point {
  return [38 + (index % 8) * 24, 42 + Math.floor(index / 8) * 24]
}
