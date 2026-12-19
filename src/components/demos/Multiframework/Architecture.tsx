import * as Fig from '@understudy-build/figure/react'
import { SiReact, SiSolid, SiVuedotjs } from 'react-icons/si'
import { LiveFigure } from '~/components/LiveFigure'

const paper = 'var(--fig-paper)'
const accent = 'var(--fig-accent)'

function Calendar() {
  return (
    <g strokeWidth={1.6}>
      <Fig.Path d="M-25 -20H25V22H-25ZM-25 -8H25" fill={paper} />
      <Fig.Path d="M-14 -24V-15M14 -24V-15" strokeWidth={3} />
      {[-1, 0, 1].map((row) => (
        <g key={row} transform={`translate(0 ${7 + 9 * row})`}>
          <Fig.Path d="M-18 0h3m8 0h3m8 0h3m8 0h3" strokeWidth={2} />
        </g>
      ))}
      <Fig.Point at={[5.5, 7]} radius={4.5} tone="accent" />
    </g>
  )
}

export function CouplingFigure({ figure }: { figure?: string }) {
  return (
    <LiveFigure
      figure={figure}
      caption="A date picker tied to React through its state hooks"
    >
      <div className="mx-auto max-w-2xl">
        <Fig.Figure
          viewBox={[0, 0, 420, 264]}
          theme={{ fontSize: 16 }}
          label="React and a date picker overlap. When the picker uses React hooks to manage date selection, that logic depends on React."
        >
          <defs>
            <pattern
              id="coupling-hatch"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(35)"
            >
              <path d="M0 0V6" stroke={accent} strokeWidth={2} />
            </pattern>
          </defs>
          <Fig.Guide from={[15, 119]} to={[405, 119]} dashed />
          {[138, 282].map((x) => (
            <g key={x}>
              <Fig.Point at={[x, 119]} radius={100} open fill={paper} strokeWidth={1.4} />
              <Fig.Path d={`M${x} 13v12m0 188v12`} tone="muted" />
            </g>
          ))}
          <Fig.Path
            d="M210 49.6A100 100 0 0 1 210 188.4A100 100 0 0 1 210 49.6Z"
            tone="accent"
            fill="url(#coupling-hatch)"
            strokeWidth={1.6}
          />
          <SiReact x={81} y={71} size={58} stroke="none" />
          <Fig.Text at={[110, 154]}>React</Fig.Text>
          <g transform="translate(310 100)">
            <Calendar />
          </g>
          <Fig.Text at={[310, 154]}>Date picker</Fig.Text>
          <Fig.Path d="M210 119V223" stroke={paper} strokeWidth={5} />
          <Fig.Path d="M210 119V223" tone="accent" strokeWidth={1.5} />
          <Fig.Point at={[210, 119]} radius={7} open tone="accent" strokeWidth={2} />
          <Fig.Point at={[210, 119]} radius={2.5} tone="accent" />
          <Fig.Text at={[210, 239]}>Selection in a React hook</Fig.Text>
        </Fig.Figure>
      </div>
    </LiveFigure>
  )
}

const frameworks = [
  { name: 'React', Icon: SiReact },
  { name: 'Vue', Icon: SiVuedotjs },
  { name: 'Solid', Icon: SiSolid },
]

function Adapter() {
  return (
    <g>
      <Fig.Path d="M-37 -11H-29M-37 0H-29M-37 11H-29M29 -6H37M29 6H37" strokeWidth={2} />
      <Fig.Path
        d="M-29 -18H22L29 -11V18H-29Z"
        fill="var(--accent-soft)"
        tone="accent"
        strokeWidth={1.5}
      />
      <Fig.Path
        d="M-28 -11H-12L-7 -6H28M-28 11H-12L-7 6H28M-28 0H-17"
        tone="accent"
        strokeWidth={1.5}
      />
      <Fig.Point at={[-16, 0]} radius={2} tone="accent" />
      <Fig.Point at={[10, -6]} radius={3} tone="accent" open />
      <Fig.Point at={[1, 6]} radius={3} tone="accent" open />
    </g>
  )
}

export function AdaptersFigure({ figure }: { figure?: string }) {
  return (
    <LiveFigure
      figure={figure}
      caption="Three framework adapters share one date picker core"
    >
      <div className="mx-auto max-w-3xl">
        <Fig.Figure
          viewBox={[0, 0, 442, 264]}
          theme={{ fontSize: 16 }}
          label="React, Vue and Solid each have an adapter. The adapter connects the framework’s state and rendering APIs to the same date selection logic."
        >
          <Fig.Text at={[76, 26]} tone="muted">
            Frameworks
          </Fig.Text>
          <Fig.Text at={[211, 26]} tone="muted">
            Adapters
          </Fig.Text>
          <Fig.Text at={[363, 26]} tone="muted">
            Shared core
          </Fig.Text>
          <Fig.Guide from={[211, 44]} to={[211, 249]} dashed />
          {frameworks.map(({ name, Icon }, i) => {
            const y = 76 + i * 70
            return (
              <g key={name} transform={`translate(0 ${y})`}>
                <Icon x={19} y={-17} size={34} stroke="none" />
                <Fig.Text at={[89, 1]}>{name}</Fig.Text>
                <Fig.Path
                  d="M122 0H139Q145 0 151 -6L156 -11H174M122 0H174M139 0Q145 0 151 6L156 11H174"
                  tone="muted"
                />
                <Fig.Point at={[122, 0]} radius={3} />
                <g transform="translate(211 0)">
                  <Adapter />
                </g>
                <Fig.Path
                  d="M248 -6H253L259 0L253 6H248"
                  tone="accent"
                  strokeWidth={1.5}
                />
              </g>
            )
          })}
          <Fig.Path
            d="M259 76H268Q278 76 278 86V110Q278 120 288 120H310M259 146H310M259 216H268Q278 216 278 206V182Q278 172 288 172H310"
            tone="accent"
            strokeWidth={1.5}
          />
          <Fig.Point at={[363, 146]} radius={68} open strokeWidth={1.5} />
          {[-1, 0, 1].map((i) => (
            <Fig.Point
              key={i}
              at={[363 - Math.sqrt(68 ** 2 - (i * 26) ** 2), 146 + i * 26]}
              radius={3}
              tone="accent"
            />
          ))}
          <g transform="translate(363 127)">
            <Calendar />
          </g>
          <Fig.Text at={[363, 171]}>Date logic</Fig.Text>
        </Fig.Figure>
      </div>
    </LiveFigure>
  )
}
