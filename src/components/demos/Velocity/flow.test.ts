import { expect, it } from 'vitest'
import { direct, flow } from './flow'

it('ships the oldest idea first, even when two queues overlap', () => {
  let shipped = 0
  for (let tick = 0; tick <= direct; tick++) {
    const frame = flow(tick)
    const pending = frame.blocks.filter((block) => !block.shipped)
    expect(frame.shipped).toBeGreaterThanOrEqual(shipped)
    expect(pending.map((block) => block.id)).toEqual(
      Array.from(
        { length: frame.arrived - frame.shipped },
        (_, i) => frame.shipped + i + 1,
      ),
    )
    shipped = frame.shipped
  }
})

it('keeps new ideas moving at the arrival rate after the last bottleneck clears', () => {
  const start = flow(direct)
  for (const tick of [1, 2, 3, 11, 12, 13, 1000, 1000001]) {
    const previous = flow(direct + tick - 1)
    const frame = flow(direct + tick)
    for (const block of frame.blocks) {
      const before = previous.blocks.find((idea) => idea.id === block.id)
      expect(block.step).toBe(before ? before.step + 1 : 0)
    }
    expect(frame.arrived - start.arrived).toBe(Math.floor(tick / 2))
    expect(frame.shipped - start.shipped).toBe(Math.floor(tick / 2))
  }
})
