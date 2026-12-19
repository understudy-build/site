import * as Fig from '@understudy-build/figure/react'
import clsx from 'clsx'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

const layers = [
  {
    name: 'Foundations',
    cost: 'Built once',
    action: 'Prevent the mistake',
    example:
      'The translation hook accepts only keys from the base locale. A typo in “settings.save” fails to compile.',
  },
  {
    name: 'Deterministic checks',
    cost: 'Seconds',
    action: 'Catch it on every edit',
    example:
      'A developer hard-codes the English label instead of using a translation key. The lint rule blocks the merge.',
  },
  {
    name: 'Context',
    cost: 'Tokens · Probabilistic',
    action: 'Guide the first attempt',
    example:
      'The migration recipe tells the agent where to find “settings.save” before it creates a duplicate key.',
  },
  {
    name: 'Agentic verification',
    cost: 'Minutes · Probabilistic',
    action: 'Verify the running app',
    example:
      'The agent opens the German settings page on a phone. “Änderungen speichern” spills out of the button.',
  },
  {
    name: 'Human review',
    cost: 'Hours',
    action: 'Judge the meaning',
    example:
      'The label says “Save changes”, but the action publishes them immediately. A reviewer asks for “Publish changes”.',
  },
]

const project = Fig.projection({
  origin: [144, 260],
  x: [1, -0.36],
  y: [1, 0.36],
  z: [0, -1],
})

function line(points: Fig.Point[]) {
  return 'M' + points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')
}

// Keep the callouts fixed as the layers fold together.
function plane(i: number, separation: number) {
  const size = 84 - 16 * i
  const depth = size * 0.6
  const height = 90 * (1 - separation) + i * (9 + 46 * separation)
  const a = project([-size, -depth, height])
  const b = project([size, -depth, height])
  const c = project([size, depth, height])
  const d = project([-size, depth, height])
  const grid = []
  for (let offset = 16; offset < size * 2; offset += 16) {
    grid.push(
      line([
        project([offset - size, -depth, height]),
        project([offset - size, depth, height]),
      ]),
    )
  }
  for (let offset = 16; offset < depth * 2; offset += 16) {
    grid.push(
      line([
        project([-size, offset - depth, height]),
        project([size, offset - depth, height]),
      ]),
    )
  }
  return { a, b, c, d, grid: grid.join(''), row: 278 - 58 * i }
}

function Pyramid({
  active,
  separation,
  select,
}: {
  active: number
  separation: number
  select?: (index: number) => void
}) {
  const planes = layers.map((_, i) => plane(i, separation))
  const reduced = useReducedMotion()
  return (
    <Fig.Figure
      viewBox={[0, 0, 350, 324]}
      theme={{ fontSize: 15 }}
      label="Five layers share a center. Foundations form the broad base. Deterministic checks, context and agentic verification narrow to human review at the tip."
    >
      <Fig.Guide from={[144, 4]} to={[144, 320]} dashed />
      {(['a', 'b', 'c', 'd'] as const).map((key) => (
        <Fig.Guide key={key} from={planes[0][key]} to={planes[4][key]} dashed />
      ))}
      {planes.map(({ a, b, c, d, grid, row }, i) => {
        const selected = i === active
        const tone = selected ? 'accent' : 'ink'
        const outline = line([a, b, c, d]) + 'Z'
        const side =
          line([a, d, c, [c[0], c[1] + 5], [d[0], d[1] + 5], [a[0], a[1] + 5]]) + 'Z'
        return (
          <g
            key={i}
            style={{ cursor: select ? 'pointer' : undefined }}
            onClick={() => select?.(i)}
          >
            <Fig.Path
              d={side}
              tone={tone}
              fill={selected ? 'var(--accent)' : 'var(--panel-2)'}
            />
            <Fig.Path
              d={outline}
              tone={tone}
              fill="var(--fig-paper)"
              strokeWidth={selected ? 2 : 1}
            />
            <Fig.Path d={grid} tone={tone} opacity={selected ? 0.65 : 0.22} />
            <motion.path
              d={outline}
              stroke="none"
              fill="var(--accent)"
              initial={false}
              animate={{ opacity: selected ? 0.16 : 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
            />
            <Fig.Path
              d={line([c, [282, c[1]], [308, row], [318, row]])}
              tone={tone}
              strokeWidth={selected ? 2 : 1}
            />
            <Fig.Point at={c} radius={selected ? 4 : 2.5} tone={tone} />
            <Fig.Point at={[332, row]} radius={13} tone={tone} open={!selected} />
            <Fig.Text at={[332, row]} fill={selected ? 'var(--accent-ink)' : 'var(--fg)'}>
              {i + 1}
            </Fig.Text>
          </g>
        )
      })}
    </Fig.Figure>
  )
}

export function HierarchyFigure({ figure }: { figure?: string }) {
  const [active, select] = useState(1)
  const [separation, spread] = useState(90)
  const hydrated = useHydrated()
  const name = useId()
  const layer = layers[active]
  return (
    <LiveFigure figure={figure} caption="The behavioral enforcement hierarchy">
      <div className="@container text-xs">
        <div className="mx-auto max-w-3xl p-3 @[34rem]:grid @[34rem]:grid-cols-[58%_42%] @[34rem]:items-center">
          <div className="mx-auto w-full max-w-sm @[34rem]:max-w-none">
            <Pyramid
              active={active}
              separation={separation / 100}
              select={hydrated ? select : undefined}
            />
          </div>
          <div className="flex flex-col @[34rem]:aspect-[254/290] @[34rem]:flex-col-reverse @[34rem]:pr-1">
            {layers.map(({ name: title, cost, action }, i) => (
              <label
                key={title}
                className={clsx(
                  'relative flex min-h-11 flex-1 items-center gap-2 px-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-[-2px] @[34rem]:ml-1',
                  hydrated && 'hover:bg-panel-2 cursor-pointer',
                  i === active && 'bg-accent-soft',
                )}
              >
                {hydrated && (
                  <input
                    type="radio"
                    name={name}
                    checked={active === i}
                    onChange={() => select(i)}
                    aria-label={title}
                    aria-description={cost + '. ' + action}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                )}
                <span className="text-muted @[34rem]:hidden">{i + 1}</span>
                <span>
                  <span
                    className={clsx('block font-semibold', i === active && 'text-accent')}
                  >
                    {title}
                  </span>
                  <span className="text-muted">{cost}</span>
                  <span className={hydrated ? 'hidden @[34rem]:block' : 'block'}>
                    {action}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
        {hydrated && (
          <label className="border-line text-muted flex min-h-11 items-center gap-3 border-t px-4">
            Separation{' '}
            <input
              type="range"
              min={0}
              max={100}
              value={separation}
              onChange={(event) => spread(event.currentTarget.valueAsNumber)}
              className="accent-accent w-0 flex-1 cursor-ew-resize"
            />
          </label>
        )}
        <div className="border-line bg-panel-2 border-t px-4 py-3 leading-relaxed">
          <p className="mb-2 font-semibold">
            The “Save changes” button must appear in the user’s language.
          </p>
          <output className="block">
            <span className="mb-1 block font-semibold @[34rem]:sr-only">
              {layer.action}
            </span>
            {layer.example}
          </output>
        </div>
      </div>
    </LiveFigure>
  )
}
