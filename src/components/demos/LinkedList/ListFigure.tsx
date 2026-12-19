import * as Fig from '@understudy-build/figure/react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

const nodes = ['A', 'B', 'C']
const fields = {
  singly: ['next'],
  doubly: ['prev', 'next'],
} as const

interface ListProps {
  figure?: string
  links: keyof typeof fields
  circular?: boolean
}

interface Pointer {
  from: number
  field: 'next' | 'prev'
}

type Target = { kind: 'node' | 'loop'; index: number } | { kind: 'null'; index: null }

function destination({ from, field }: Pointer, circular: boolean): Target {
  const index = from + (field === 'next' ? 1 : -1)
  if (nodes[index]) return { kind: 'node', index }
  if (!circular) return { kind: 'null', index: null }
  return { kind: 'loop', index: (index + nodes.length) % nodes.length }
}

const pitch = 144
const span = (nodes.length - 1) * pitch

// Draw both directions in the same local coordinates. A half turn puts prev on
// the lower track and routes its return to the opposite end of the list.
function Link({
  field,
  target,
  active,
  paired,
}: {
  field: Pointer['field']
  target: Target['kind']
  active: boolean
  paired: boolean
}) {
  const reduced = useReducedMotion()
  const y = paired ? -10 : 0
  const wraps = target === 'loop'
  const end = wraps ? -span - 46 : target === 'null' ? 66 : pitch - 46
  const route = wraps
    ? `M30 ${y} H64 q16 0 16 -16 V-50 q0 -16 -16 -16
       H${-span - 64} q-16 0 -16 16 V${y - 16} q0 16 16 16 H${end}`
    : `M30 ${y} H${end}`

  return (
    <g transform={field === 'prev' ? 'rotate(180)' : undefined}>
      <Fig.Point at={[30, y]} radius={3.5} tone={active ? 'accent' : 'ink'} />
      <Fig.Path d={route} tone="muted" strokeWidth={1.5} />
      {active && (
        <motion.path
          d={route}
          stroke="var(--accent)"
          strokeWidth={3}
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: wraps ? 0.48 : 0.24, ease: 'easeInOut' }}
        />
      )}
      <Fig.Arrow
        from={[end - 18, y]}
        to={[end, y]}
        tone={active ? 'accent' : 'muted'}
        strokeWidth={active ? 3 : 1.5}
      />
      {target === 'null' && (
        <g transform={`translate(96 ${y}) rotate(${field === 'prev' ? 180 : 0})`}>
          <Fig.Text at={[0, 0]} tone={active ? 'accent' : 'muted'}>
            null
          </Fig.Text>
        </g>
      )}
    </g>
  )
}

const button =
  'min-h-10 flex-1 cursor-pointer border border-line-strong px-3 enabled:hover:border-accent enabled:hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-45'

export function ListFigure({ figure, links, circular = false }: ListProps) {
  const hydrated = useHydrated()
  const [step, setStep] = useState<Pointer | null>(null)
  const current = step ? destination(step, circular).index : 0
  const paired = links === 'doubly'
  const path = nodes.join(paired ? ' ↔ ' : ' → ')
  const forward = circular ? `${path} → A` : `${path} → null`
  const description = paired ? `${circular ? 'C' : 'null'} ← ${forward}` : forward

  const caption = `A ${circular ? 'circular ' : ''}${links} linked list`
  const next = `Head A points to B, B to tail C, and C to ${circular ? 'A' : 'null'}.`
  const prev = paired
    ? ` In reverse, C points to B, B to A, and A to ${circular ? 'C' : 'null'}.`
    : ''

  return (
    <LiveFigure figure={figure} caption={caption}>
      <div className="mx-auto max-w-2xl">
        <Fig.Figure
          viewBox={[0, 0, 560, 180]}
          label={next + prev}
          theme={{ fontSize: 19 }}
        >
          {nodes.map((node, index) => {
            const selected = current === index
            const edge = index === 0 || index === nodes.length - 1
            return (
              <g key={node} transform={`translate(${280 - span / 2 + pitch * index} 90)`}>
                {edge && (
                  <Fig.Text at={[0, -44]} tone="muted">
                    {index === 0 ? 'HEAD' : 'TAIL'}
                  </Fig.Text>
                )}
                <Fig.Path
                  d="M-42 -26 H42 V26 H-42 Z"
                  tone={selected ? 'accent' : 'ink'}
                  strokeWidth={selected ? 2.5 : 1.5}
                  fill={selected ? 'var(--accent-soft)' : 'none'}
                />
                <Fig.Text
                  at={[paired ? 0 : -12, 0]}
                  attrs={{ 'font-size': 24, 'font-weight': 600 }}
                >
                  {node}
                </Fig.Text>
                {fields[links].map((field) => {
                  const target = destination({ from: index, field }, circular)
                  const x = field === 'next' ? 18 : -18
                  return (
                    <g key={field}>
                      <Fig.Guide from={[x, -26]} to={[x, 26]} opacity={0.65} />
                      <Link
                        field={field}
                        paired={paired}
                        target={target.kind}
                        active={step?.from === index && step.field === field}
                      />
                    </g>
                  )
                })}
                {selected && (
                  <Fig.Path d="M-6 42 L0 34 L6 42 Z" tone="accent" fill="currentColor" />
                )}
              </g>
            )
          })}
        </Fig.Figure>
      </div>
      <div className="border-line bg-panel-2 flex min-h-16 flex-col justify-between gap-2 border-t px-3 py-2 text-xs min-[27rem]:flex-row min-[27rem]:items-center">
        {hydrated ? (
          <>
            <div className="flex gap-2">
              {fields[links].map((field) => (
                <button
                  key={field}
                  type="button"
                  className={button}
                  disabled={current === null}
                  onClick={() => current !== null && setStep({ from: current, field })}
                >
                  .{field}
                </button>
              ))}
              <button
                type="button"
                className={button}
                disabled={!step}
                onClick={() => setStep(null)}
              >
                Reset
              </button>
            </div>
            <output className="text-center">
              {step
                ? `${nodes[step.from]}.${step.field} → ${current === null ? 'null' : nodes[current]}`
                : 'head → A'}
            </output>
          </>
        ) : (
          <span>{description}</span>
        )}
      </div>
    </LiveFigure>
  )
}
