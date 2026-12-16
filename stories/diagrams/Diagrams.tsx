import { useState } from 'react'
import { Drawing, Guide, Path, Plate, Point, Scale } from '../drawing/Drawing'

// This layout is for a forward chain with exits to its initial state.
// Branches and arbitrary cycles use the Mermaid stories.
type Step = { event: string; state: string; exits: readonly string[] }
type Chain = {
  title: string
  initial: string
  steps: readonly [Step, Step] | readonly [Step, Step, Step]
}
export function StateDiagram({ title, initial, steps }: Chain) {
  const [selected, setSelected] = useState(steps.length - 1)
  const labels = [initial, ...steps.map((step) => step.state)]
  const gap = 552 / steps.length
  const x = (i: number) => 84 + gap * i
  const arcs = [
    `M${x(1)} 111C${x(1)} 50 84 50 84 111`,
    `M${x(2)} 155C${x(2)} 281 84 281 84 155`,
    'M636 109C636 -19 40 -21 62 126',
  ]
  const positions = [
    [x(0.5) + 24, 72],
    [x(1), 249],
    [411, 19],
  ]
  const caption = [...labels.slice(0, selected + 2), initial].join(' → ')
  return (
    <Plate
      title={title}
      caption={caption}
      controls={steps.map(({ state }, i) => (
        <button key={state} aria-pressed={i === selected} onClick={() => setSelected(i)}>
          {state}
        </button>
      ))}
    >
      <Drawing
        height={270}
        description={steps
          .map(
            ({ event, state, exits }, i) =>
              `From ${labels[i]}, ${event} leads to ${state}. ${exits.join(' or ')} returns to ${initial}.`,
          )
          .join(' ')}
      >
        <Guide from={[0, 133]} to={[720, 133]} dashed />
        {steps.map(({ event, exits, state }, i) => (
          <g key={state}>
            <Path
              key={selected}
              d={arcs[i]}
              role={i === selected ? 'trace' : 'hidden'}
              arrow
            />
            <text className="halo" x={positions[i][0]} y={positions[i][1]}>
              {exits.join(', ')}
            </text>
            <Path
              d={`M${x(i) + 23} 133h${gap - 46}`}
              role={i <= selected ? 'trace' : 'hidden'}
              arrow
            />
            <text x={x(i + 0.5)} y={120} className="halo">
              {event}
            </text>
          </g>
        ))}
        {labels.map((label, i) => (
          <g key={label}>
            <Guide from={[x(i), 86]} to={[x(i), 221]} dashed />
            <circle cx={x(i)} cy={133} r={35} className="guide dashed" />
            <Point at={[x(i), 133]} r={21} open />
            <Point at={[x(i), 133]} r={15} open />
            {i <= selected + 1 && <Point at={[x(i), 133]} r={6} />}
            <text x={x(i)} y={185} className="halo">
              {label}
            </text>
          </g>
        ))}
      </Drawing>
    </Plate>
  )
}

type Stage = { name: string; detail: string }
export function PipelineDiagram({
  title,
  stages,
}: {
  title: string
  stages: readonly [Stage, Stage, ...Stage[]]
}) {
  const [focus, setFocus] = useState(0)
  const step = 648 / stages.length
  return (
    <Plate
      title={title}
      caption={stages[focus].detail}
      controls={
        <>
          <button disabled={focus === 0} onClick={() => setFocus(focus - 1)}>
            Previous
          </button>
          <button
            disabled={focus === stages.length - 1}
            onClick={() => setFocus(focus + 1)}
          >
            Next
          </button>
        </>
      }
    >
      <Drawing height={230} description={stages.map((s) => s.name).join(' → ')}>
        <Scale
          kind="linear"
          from={[36, 184]}
          steps={stages.length * 10}
          major={10}
          length={648}
        />
        <Guide from={[36, 184]} to={[684, 184]} />
        {stages.map(({ name }, i) => {
          const x = 36 + (i + 0.5) * step
          return (
            <g key={name}>
              <Guide from={[x, 23]} to={[x, 172]} dashed />
              {i > 0 && (
                <Path
                  d={`M${x - step + 35} 92h${step - 70}`}
                  role={i <= focus ? 'trace' : 'hidden'}
                  arrow
                />
              )}
              <circle cx={x} cy={92} r={44} className="guide dashed" />
              <Point at={[x, 92]} r={32} open />
              {i === focus && <circle cx={x} cy={92} r={27} strokeWidth={2} />}
              <text x={x} y={98}>
                0{i + 1}
              </text>
              <text x={x} y={161} className="halo">
                {name}
              </text>
            </g>
          )
        })}
        <path className="dot" d={`M${36 + (focus + 0.5) * step} 191l-6 10h12Z`} />
      </Drawing>
    </Plate>
  )
}

type Exchange = [from: string, message: string, to: string]
export function SequenceDiagram({
  title,
  messages,
}: {
  title: string
  messages: readonly [Exchange, ...Exchange[]]
}) {
  const actors = Array.from(new Set(messages.flatMap(([from, , to]) => [from, to])))
  const [active, select] = useState(0)
  const x = (actor: string) => 90 + (540 * actors.indexOf(actor)) / (actors.length - 1)
  const height = 72 + messages.length * 47
  return (
    <Plate
      title={title}
      caption={messages[active].join(' → ')}
      controls={messages.map(([, label], i) => (
        <button
          key={i}
          aria-pressed={active === i}
          aria-label={`Step ${i + 1}, ${label}`}
          onClick={() => select(i)}
        >
          {i + 1}
        </button>
      ))}
    >
      <Drawing
        description={messages.map((row) => row.join(' → ')).join('. ')}
        height={height}
      >
        {actors.map((actor) => (
          <g key={actor}>
            <text x={x(actor)} y={28}>
              {actor}
            </text>
            <Guide from={[x(actor), 42]} to={[x(actor), height - 20]} dashed />
          </g>
        ))}
        {messages.map(([from, message, to], i) => {
          const y = 77 + i * 47
          const mark =
            i === active
              ? { radius: 4, label: 'halo' }
              : { radius: 2, label: 'tiny halo' }
          return (
            <g key={i}>
              <text className="tiny" x={24} y={y + 4}>
                {i + 1}
              </text>
              <Point at={[x(from), y]} r={mark.radius} />
              <Path
                d={`M${x(from)} ${y}H${x(to)}`}
                role={i === active ? 'trace' : x(from) > x(to) ? 'hidden' : 'outline'}
                arrow
              />
              <text x={(x(from) + x(to)) / 2} y={y - 10} className={mark.label}>
                {message}
              </text>
            </g>
          )
        })}
      </Drawing>
    </Plate>
  )
}
