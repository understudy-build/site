import { group } from '@understudy-build/figure'
import { palette, wide } from '~/components/demos/Velocity/delivery'
import { eras, tickSeconds } from '~/components/demos/Velocity/flow'
import type { Image } from './image'
import { dissolve, phase } from './pass'

const [, , trust, next] = eras
const ticks = next.tick - trust.tick
// The still sits this far into the era. The pass plays the era out, then dissolves into the
// run-up to the era and plays up to the still again.
const lead = trust.focus - trust.tick
const end = 1 - lead / ticks
const fade = 0.08

/** The conveyor at a tick, with the two custom properties its cubes are colored by. */
const rail = (tick: number) => group(wide(tick).marks, { class: palette })

export const conveyor: Image = {
  label: `Ideas ride a conveyor through Write, Verify and Trust to Shipped. ${wide(trust.focus).backlog}.`,
  seconds: ticks * tickSeconds,
  marks: (progress) => {
    const tick = trust.tick + ((lead + progress * ticks) % ticks)
    const incoming = phase(progress, [end - fade, end])
    if (progress < end - fade || progress >= end) return [rail(tick)]
    return [dissolve([rail(tick), rail(trust.tick - (end - progress) * ticks)], incoming)]
  },
}
