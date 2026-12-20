import * as Fig from '@understudy-build/figure/react'
import clsx from 'clsx'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

interface Node {
  name: string
  at: Fig.Point
  children: Node[]
}

const root: Node = {
  name: 'A',
  at: [260, 46],
  children: [
    {
      name: 'B',
      at: [150, 140],
      children: [
        { name: 'D', at: [95, 234], children: [] },
        { name: 'E', at: [205, 234], children: [] },
      ],
    },
    {
      name: 'C',
      at: [370, 140],
      children: [
        { name: 'F', at: [315, 234], children: [] },
        { name: 'G', at: [425, 234], children: [] },
      ],
    },
  ],
}

function* depthFirst(node: Node): Generator<Node> {
  yield node
  for (const child of node.children) yield* depthFirst(child)
}

function* breadthFirst(node: Node): Generator<Node> {
  const queue = [node]
  while (queue.length) {
    const current = queue.shift()!
    yield current
    queue.push(...current.children)
  }
}

export const nodes = [...breadthFirst(root)]
export const levels = [...new Set(nodes.map(({ at }) => at[1]))]
const structure = nodes
  .filter((node) => node.children.length)
  .map(
    (node) =>
      `${node.name} has children ${node.children.map((child) => child.name).join(' and ')}.`,
  )
  .join(' ')

export const traversals = [
  { title: 'Depth first', short: 'DFS', order: [...depthFirst(root)] },
  { title: 'Breadth first', short: 'BFS', order: nodes },
]

function Tree({ order, step }: { order: Node[]; step: number }) {
  const reduced = useReducedMotion()
  const visited = order.slice(0, step)
  const current = order[step - 1]
  return (
    <Fig.Figure
      viewBox={[0, 0, 500, 300]}
      label={`${structure} Visited in order: ${visited.map((node) => node.name).join(', ')}.`}
    >
      <Fig.Text at={[36, 17]} tone="muted" attrs={{ 'font-size': 17 }}>
        depth
      </Fig.Text>
      <Fig.Scale
        kind="linear"
        from={[0, 0]}
        steps={(levels.length - 1) * 10}
        major={10}
        length={levels[levels.length - 1] - levels[0]}
        attrs={{ transform: `translate(56 ${levels[0]}) rotate(90)` }}
        tone="muted"
      />
      {levels.map((y, depth) => (
        <g key={depth}>
          <Fig.Text at={[27, y]} tone="muted" attrs={{ 'font-size': 18 }}>
            {depth}
          </Fig.Text>
          <Fig.Guide from={[56, y]} to={[472, y]} dashed />
        </g>
      ))}
      <Fig.Leader
        at={[280, 30]}
        to={[350, 16]}
        label="root"
        tone="muted"
        attrs={{ 'font-size': 17 }}
      />
      <Fig.Leader
        at={[115, 251]}
        to={[175, 280]}
        label="leaf"
        tone="muted"
        attrs={{ 'font-size': 17 }}
      />
      {nodes.map((parent) =>
        parent.children.map((child) => (
          <g key={child.name}>
            <Fig.Guide
              from={parent.at}
              to={child.at}
              tone="muted"
              opacity={0.8}
              strokeWidth={1.5}
            />
            <motion.path
              d={`M${parent.at.join(' ')} L${child.at.join(' ')}`}
              stroke="var(--accent)"
              strokeWidth={3}
              initial={false}
              animate={{ pathLength: visited.includes(child) ? 1 : 0 }}
              transition={{ duration: reduced ? 0 : 0.26, ease: 'easeOut' }}
            />
          </g>
        )),
      )}
      {nodes.map((node) => (
        <g key={node.name}>
          <Fig.Point
            at={node.at}
            radius={22}
            open
            fill={current === node ? 'var(--accent)' : 'var(--panel)'}
            tone={visited.includes(node) ? 'accent' : 'muted'}
            strokeWidth={visited.includes(node) ? 2 : 1.5}
          />
          <Fig.Text
            at={node.at}
            fill={current === node ? 'var(--accent-ink)' : 'var(--fg)'}
            attrs={{ 'font-size': 21, 'font-weight': 600 }}
          >
            {node.name}
          </Fig.Text>
        </g>
      ))}
    </Fig.Figure>
  )
}

export function TreeFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const name = useId()
  const Heading = hydrated ? 'button' : 'span'
  // The third yield is the first point where the two traversals disagree.
  const [traversal, select] = useState(traversals[0])
  const [step, seek] = useState(3)
  const { order, title } = traversal
  const control =
    'bg-panel border-line-strong hover:enabled:border-accent min-h-10 cursor-pointer border px-3 whitespace-nowrap disabled:cursor-default disabled:opacity-50'
  return (
    <LiveFigure
      figure={figure}
      label="Tree traversal"
      caption="Depth-first search follows a branch to its leaves. Breadth-first search visits each level in turn."
    >
      <div className="mx-auto max-w-xl py-3">
        <Tree order={order} step={step} />
      </div>
      <div className="border-line @container border-t text-xs">
        {traversals.map((method) => (
          <div
            key={method.title}
            className="border-line grid grid-cols-[3.5rem_repeat(7,1fr)] items-stretch border-b @[19rem]:grid-cols-[minmax(7.5rem,1fr)_repeat(7,1fr)]"
          >
            <Heading
              {...(hydrated && {
                type: 'button' as const,
                'aria-label': method.title,
                'aria-pressed': method === traversal,
                onClick: () => select(method),
              })}
              className={clsx(
                'enabled:hover:bg-accent-soft flex items-center px-3 text-left enabled:cursor-pointer',
                method === traversal ? 'text-fg bg-accent-soft font-bold' : 'text-muted',
              )}
            >
              <span className="@[19rem]:hidden">{method.short}</span>
              <span className="hidden @[19rem]:inline">{method.title}</span>
            </Heading>
            {method.order.map(({ name: letter }, i) => (
              <label
                className={clsx(
                  'border-line has-focus-visible:outline-fg relative grid min-h-11 place-items-center border-l has-focus-visible:outline-2 has-focus-visible:-outline-offset-2',
                  hydrated && 'cursor-pointer hover:underline',
                  method === traversal && i === step - 1
                    ? 'bg-accent text-accent-ink font-bold'
                    : i === step - 1
                      ? 'bg-accent-soft text-fg font-bold'
                      : method === traversal && i < step
                        ? 'text-fg font-bold'
                        : 'text-muted',
                )}
                key={letter}
              >
                {hydrated && (
                  <input
                    type="radio"
                    name={name}
                    aria-label={`${method.title}, step ${i + 1}, ${letter}`}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                    checked={method === traversal && step === i + 1}
                    onChange={() => {
                      select(method)
                      seek(i + 1)
                    }}
                  />
                )}
                <span aria-hidden={hydrated}>{letter}</span>
              </label>
            ))}
          </div>
        ))}
        <div className="bg-panel-2 grid min-h-16 grid-cols-[1fr_auto_1fr] items-center px-2 @[19rem]:px-3">
          {hydrated && (
            <button
              className={clsx(control, 'justify-self-end')}
              aria-label="Previous"
              type="button"
              disabled={step === 1}
              onClick={() => seek(step - 1)}
            >
              Prev
            </button>
          )}
          <output className="col-start-2 px-2 text-center @[19rem]:px-4">
            <span className="sr-only">{title}, </span>
            <span className="text-muted">
              {step} / {order.length}
            </span>{' '}
            · yield {order[step - 1].name}
          </output>
          {hydrated && (
            <button
              className={clsx(control, 'justify-self-start')}
              type="button"
              disabled={step === order.length}
              onClick={() => seek(step + 1)}
            >
              Next
            </button>
          )}
        </div>
      </div>
    </LiveFigure>
  )
}
