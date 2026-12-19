// One idea arrives every two ticks. The rates are illustrative. A tick moves
// a free cube half a station, or lets the oldest idea leave a queue.
export const tickSeconds = 0.4
export const stations = ['Ideas', 'Write', 'Verify', 'Trust', 'Shipped'] as const
const write = 3
const verify = 5
const trust = 7
const exit = stations.length * 2
const cadence = 2
export const arrivalSeconds = tickSeconds * cadence

// Both inputs are percentages. CI only catches a share of the defective changes.
function defects(defective: number, catchRate: number) {
  const missed = (defective * (100 - catchRate)) / 100
  return { defective, catchRate, missed }
}

export const eras = [
  {
    name: 'Write',
    date: 'Before Nov 2025',
    tick: 0,
    focus: 6,
    defects: defects(16, 75),
    summary:
      'CI already blocks most defects with the compiler, lint rules and tests. Ideas arrive faster than the team can write the code.',
  },
  {
    name: 'Verify',
    date: 'Nov 2025',
    tick: 12,
    focus: 24,
    defects: defects(8, 80),
    summary:
      'Agents clear the writing backlog. Integration and end-to-end tests catch broken workflows, but changes still pile up at review.',
  },
  {
    name: 'Trust',
    date: 'Sep 2026',
    tick: 32,
    focus: 40,
    defects: defects(6, 90),
    summary:
      'Stronger models introduce fewer defects. Property tests explore retries and crashes. Agents turn new failures into regression tests that run on every PR.',
  },
  {
    name: 'Intent?',
    date: 'Hypothetical',
    tick: 48,
    focus: 48,
    defects: defects(4, 95),
    summary:
      'What if clear intent were enough? A better model introduces fewer defects. The checks are more complete. Manual review is only needed for the most complex changes.',
  },
] as const
export const direct = eras[3].tick
// Let every idea already on the rail leave before repeating the pattern.
const steady = direct + exit

function open(slot: number, tick: number) {
  if (slot === write && tick < eras[1].tick) return (tick - 3) % 6 === 0
  if (slot === verify && tick >= eras[1].tick && tick < eras[2].tick)
    return tick % 3 !== 0
  if (slot === trust && tick >= eras[2].tick && tick < direct) return tick % 5 !== 0
  return true
}

type Move = {
  id: number
  slot: number
  level: number
  moving: boolean
  ahead: number
  lift: number
}

function schedule() {
  let slots = Array.from({ length: exit }, (): number[] => [])
  const frames: Move[][] = []
  let id = 0
  // Start with ideas already on the rail, and record one full period of free flow.
  for (let tick = -12; tick < steady + cadence; tick++) {
    if (tick % cadence === 0) slots[0].push(++id)
    const next = slots.map((): number[] => [])
    const moves: Move[] = []
    // Process the front of the line first so a new arrival joins the back.
    for (let slot = exit - 1; slot >= 0; slot--) {
      slots[slot].forEach((id, level) => {
        const moving = level === 0 && open(slot, tick)
        const destination = next[moving ? slot + 1 : slot]
        const ahead = destination?.length ?? 0
        const lift = moving && ahead ? slots[slot + 1].length : 0
        moves.push({ id, slot, level, moving, ahead, lift })
        destination?.push(id)
      })
    }
    if (tick >= 0) frames.push(moves)
    slots = next
  }
  return frames
}
const frames = schedule()

function ease(time: number) {
  const x = Math.max(0, Math.min(1, time))
  return x * x * (3 - 2 * x)
}

export function flow(time: number) {
  const tick = Math.floor(time)
  const part = time - tick
  // After the last queue empties the spacing repeats, but the ideas keep coming.
  const cycles = Math.max(0, Math.floor((tick - steady) / cadence))
  const moves = frames[tick - cycles * cadence]
  const queues = stations.map((): number => 0)
  const blocks = moves.map(({ id, slot, level, moving, ahead, lift }) => {
    if (!moving) queues[(slot - 1) / 2]++
    const step = moving ? slot + part : slot
    // An arrival rises onto the pile before it reaches it. The stack settles
    // only once the outgoing cube has cleared the bottom.
    const start = moving ? lift * ease(part * 2) : level
    const height = start + (ahead - start) * ease(part * 2 - 1)
    return { id: id + cycles, step, height, waiting: !moving, shipped: step >= trust + 1 }
  })
  const arrived = blocks[blocks.length - 1].id
  const shipped = arrived - blocks.filter((block) => !block.shipped).length
  return { blocks, queues, shipped, arrived }
}
