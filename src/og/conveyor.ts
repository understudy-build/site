import type { Mark } from '@understudy-build/figure'
import { wide } from '~/components/demos/Velocity/delivery'
import { eras } from '~/components/demos/Velocity/flow'
import type { Image } from './png'

// The figure colors its cubes with two custom properties the post's page sets.
const colors: Record<string, string> = {
  'var(--queued)': '#b19bff',
  'var(--delivered)': '#75d8b8',
}

function colored(mark: Mark): Mark {
  return (render) =>
    mark((tag, { attrs, children }) =>
      render(tag, {
        attrs: Object.fromEntries(
          Object.entries(attrs).map(([name, value]) => [
            name,
            typeof value === 'string' ? (colors[value] ?? value) : value,
          ]),
        ),
        children,
      }),
    )
}

const trust = eras[2]
const { marks, backlog } = wide(trust.focus)

export const conveyor: Image = {
  label: `Ideas ride a conveyor through Write, Verify and Trust to Shipped. ${backlog}.`,
  marks: marks.map(colored),
}
