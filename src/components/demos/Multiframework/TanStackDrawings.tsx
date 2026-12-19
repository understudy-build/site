import * as Fig from '@understudy-build/figure/react'

const paper = 'var(--fig-paper)'
const tint = 'color-mix(in srgb, var(--fig-accent) 16%, var(--fig-paper))'

export function Query() {
  return (
    <>
      <Fig.Guide from={[90, 4]} to={[90, 106]} dashed />
      {[77, 57, 37].map((y) => (
        <g key={y} transform={`translate(90 ${y})`}>
          <Fig.Path d="M-32 -6V6A32 10 0 0 0 32 6V-6" fill={paper} />
          <ellipse cy={-6} rx={32} ry={10} fill={y === 37 ? tint : paper} />
          <Fig.Point at={[-22, 6]} radius={1.7} tone="accent" />
        </g>
      ))}
      <Fig.Path
        d="M40 76A54 54 0 0 1 54 15M140 34A54 54 0 0 1 126 95"
        tone="accent"
        strokeWidth={2}
      />
      <Fig.Path d="M44 15H54L53 25M136 95H126L127 85" tone="accent" strokeWidth={2} />
    </>
  )
}

export function Table() {
  return (
    <>
      <Fig.Path d="M35 21H145V89H35ZM35 38H145M61 21V89M113 21V89" />
      <Fig.Path d="M35 55H145M35 72H145" tone="muted" opacity={0.55} />
      <Fig.Path d="M35 21H145V38H35Z" tone="accent" fill={tint} />
      <Fig.Path
        d="M42 29H53M69 29H91M120 29H137M99 27L103 31L107 27"
        tone="accent"
        strokeWidth={2}
      />
      {[46, 63, 80].map((y, i) => (
        <g key={y}>
          <Fig.Point at={[48, y]} radius={3} open />
          <Fig.Path
            d={`M70 ${y}h${32 - i * 6}M121 ${y}h${15 - i * 4}`}
            strokeWidth={2.5}
          />
        </g>
      ))}
    </>
  )
}

export function Router() {
  return (
    <>
      {[22, 55, 88].map((y) => (
        <Fig.Guide key={y} from={[22, y]} to={[158, y]} dashed />
      ))}
      <Fig.Path d="M37 55H143M74 55Q84 55 84 65V78Q84 88 94 88H143" />
      <Fig.Path
        d="M37 55H74Q84 55 84 45V32Q84 22 94 22H143"
        tone="accent"
        strokeWidth={3}
      />
      <Fig.Path d="M84 47L92 55L84 63L76 55Z" fill={paper} />
      <Fig.Point at={[37, 55]} radius={7} open tone="accent" strokeWidth={2} />
      <Fig.Point at={[37, 55]} radius={3} tone="accent" />
      <Fig.Point at={[143, 22]} radius={7} tone="accent" />
      <Fig.Point at={[143, 55]} radius={7} open />
      <Fig.Point at={[143, 88]} radius={7} open />
    </>
  )
}

export function Virtual() {
  return (
    <>
      <Fig.Path
        d="M41 6V104M128 6V104"
        tone="muted"
        attrs={{ 'stroke-dasharray': '3 4' }}
      />
      <Fig.Path d="M32 34H149V76H32Z" fill={tint} tone="accent" strokeWidth={1.6} />
      {Array.from({ length: 7 }, (_, i) => {
        const y = 13 + i * 14
        const visible = i >= 2 && i <= 4
        return (
          <g key={i} opacity={visible ? 1 : 0.35}>
            <Fig.Point at={[51, y]} radius={2} tone={visible ? 'accent' : 'muted'} />
            <Fig.Path d={`M61 ${y}H${i % 2 === 0 ? 117 : 102}`} strokeWidth={2} />
          </g>
        )
      })}
      <Fig.Path d="M137 42V68" tone="muted" />
      <Fig.Path d="M137 49V59" tone="accent" strokeWidth={4} />
    </>
  )
}

export function Charts() {
  const values: Fig.Point[] = [
    [36, 69],
    [62, 50],
    [87, 58],
    [112, 30],
    [142, 40],
  ]
  const plot = 'M' + values.join('L')
  return (
    <>
      {[24, 44, 64].map((y) => (
        <Fig.Guide key={y} from={[26, y]} to={[154, y]} dashed />
      ))}
      <Fig.Path d={plot + 'V84H36Z'} fill={tint} stroke="none" />
      <Fig.Path d="M28 15V84H153" />
      <Fig.Scale
        kind="linear"
        from={[28, 84]}
        steps={20}
        major={4}
        length={125}
        minorLength={2}
        majorLength={5}
      />
      <Fig.Path d={plot} tone="accent" strokeWidth={2.5} />
      {values.map((at) => (
        <Fig.Point key={at[0]} at={at} radius={4} open tone="accent" strokeWidth={2} />
      ))}
    </>
  )
}

export function Ranger() {
  return (
    <>
      <Fig.Path d="M30 51H150" strokeWidth={2} />
      <Fig.Scale
        kind="linear"
        from={[30, 69]}
        steps={32}
        major={4}
        length={120}
        minorLength={3}
        majorLength={7}
        tone="muted"
      />
      <Fig.Path d="M60 51H120" tone="accent" strokeWidth={4} />
      {[60, 120].map((x) => (
        <g key={x}>
          <Fig.Guide from={[x, 18]} to={[x, 90]} dashed />
          <Fig.Point at={[x, 51]} radius={9} open tone="accent" strokeWidth={2} />
          <Fig.Point at={[x, 51]} radius={3.5} tone="accent" />
        </g>
      ))}
    </>
  )
}

export function Start() {
  return (
    <>
      <Fig.Path d="M37 18H113V72H37ZM37 31H113" fill={paper} />
      <Fig.Path d="M45 25h1m6 0h1m6 0h1" strokeWidth={3} />
      <Fig.Path
        d="M59 44l-8 7 8 7m17-14 8 7-8 7m-6-18-5 22"
        tone="accent"
        strokeWidth={2}
      />
      {[51, 73].map((y) => (
        <g key={y} transform={`translate(95 ${y})`}>
          <Fig.Path d="M0 0H51V18H0Z" fill={tint} tone="accent" />
          <Fig.Path d="M8 9H23M39 9H41" strokeWidth={2.5} />
        </g>
      ))}
    </>
  )
}

export function DB() {
  return (
    <>
      <Fig.Path d="M73 40H90V72H107" tone="accent" strokeWidth={2} />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${32 + i * 75} ${14 + i * 32})`}>
          <Fig.Path d="M0 0H41V50H0ZM0 14H41M0 32H41" />
          <Fig.Path d="M0 0H41V14H0Z" tone="accent" fill={tint} />
          <Fig.Path d="M8 23H25M8 41H32" strokeWidth={2} />
        </g>
      ))}
      <Fig.Point at={[73, 40]} radius={4} tone="accent" />
      <Fig.Point at={[107, 72]} radius={4} tone="accent" />
    </>
  )
}

export function Form() {
  return (
    <>
      <Fig.Path d="M43 18H137V92H43Z" />
      <Fig.Path d="M55 30h25M55 58h31" strokeWidth={2} />
      <Fig.Path d="M55 37H125V49H55ZM55 65H125V77H55Z" tone="muted" />
      <Fig.Point
        at={[132, 81]}
        radius={15}
        open
        tone="accent"
        fill={tint}
        strokeWidth={2}
      />
      <Fig.Path d="M125 81l5 5 10-11" tone="accent" strokeWidth={3} />
    </>
  )
}

export function Store() {
  return (
    <>
      <Fig.Guide from={[90, 8]} to={[90, 102]} dashed />
      <Fig.Path
        d="M90 55L47 28M90 55L47 82M90 55L133 28M90 55L133 82"
        tone="accent"
        strokeWidth={2}
      />
      {(
        [
          [47, 28],
          [47, 82],
          [133, 28],
          [133, 82],
        ] as const
      ).map((at) => (
        <Fig.Point key={at.join()} at={at} radius={7} open />
      ))}
      <Fig.Path d="M90 30L113 43V68L90 81L67 68V43Z" fill={tint} tone="accent" />
      <Fig.Path d="M67 43L90 56L113 43M90 56V81" tone="accent" />
    </>
  )
}

export function Pacer() {
  return (
    <>
      <Fig.Path d="M29 36H151M29 78H151" tone="muted" />
      {[36, 81, 126].map((x) => (
        <g key={x}>
          <Fig.Guide from={[x, 15]} to={[x, 96]} dashed />
          <Fig.Point at={[x, 78]} radius={5} tone="accent" />
        </g>
      ))}
      {[36, 48, 60, 81, 100, 112, 126, 138].map((x) => (
        <Fig.Point key={x} at={[x, 36]} radius={4} open />
      ))}
      <Fig.Arrow from={[81, 46]} to={[81, 67]} tone="accent" />
    </>
  )
}

export function Hotkeys() {
  return (
    <>
      {[35, 103].map((x) => (
        <g key={x} transform={`translate(${x} 30)`}>
          <Fig.Path d="M0 12V44Q0 50 6 50H36Q42 50 42 44V12" />
          <rect
            width={42}
            height={42}
            rx={6}
            fill={x === 35 ? tint : paper}
            stroke={x === 35 ? 'var(--fig-accent)' : 'currentColor'}
          />
        </g>
      ))}
      <Fig.Path
        d="M51 46h10v10H51ZM51 46h-4a4 4 0 1 1 4-4v4M61 46v-4a4 4 0 1 1 4 4h-4M61 56h4a4 4 0 1 1-4 4v-4M51 56v4a4 4 0 1 1-4-4h4"
        tone="accent"
        strokeWidth={2}
      />
      <Fig.Path
        d="M85 54h10m-5-5v10M117 41V61M131 41L117 53M123 48L132 61"
        strokeWidth={2}
      />
    </>
  )
}

export function AI() {
  return (
    <>
      <Fig.Path d="M37 24H126V77H68L52 90V77H37Z" />
      <Fig.Path d="M51 43H93M51 54H86M51 65H72" strokeWidth={2} />
      <Fig.Path
        d="M125 17Q128 44 151 47Q128 50 125 77Q122 50 99 47Q122 44 125 17Z"
        fill={tint}
        tone="accent"
        strokeWidth={2}
      />
      <Fig.Path
        d="M98 64v14M91 71h14M146 20v10M141 25h10"
        tone="accent"
        strokeWidth={2}
      />
    </>
  )
}

export function Markdown() {
  return (
    <>
      <Fig.Path d="M49 16H111L131 36V94H49ZM111 16V36H131" />
      <Fig.Path
        d="M63 63V42L74 55L85 42V63M105 42V63M96 54L105 63L114 54"
        tone="accent"
        strokeWidth={3}
      />
      <Fig.Path d="M63 74H116M63 82H96" tone="muted" />
    </>
  )
}

export function Highlight() {
  return (
    <>
      <Fig.Path d="M31 36H149V54H31Z" tone="accent" fill={tint} />
      <Fig.Path d="M41 25H59M78 45H113M58 65H78M41 85H65" strokeWidth={4} />
      <Fig.Path
        d="M68 25H105M52 45H69M122 45H136M87 65H122"
        strokeWidth={4}
        tone="accent"
      />
    </>
  )
}

export function Redact() {
  return (
    <>
      <Fig.Path
        d="M35 21H145V89H35Z"
        tone="muted"
        attrs={{ 'stroke-dasharray': '4 4' }}
      />
      <Fig.Arrow from={[30, 55]} to={[56, 55]} tone="accent" strokeWidth={2} />
      <Fig.Arrow from={[150, 55]} to={[124, 55]} tone="accent" strokeWidth={2} />
      <g transform="translate(90 55)">
        {[0, 60, 120].map((angle) => (
          <ellipse key={angle} transform={`rotate(${angle})`} rx={26} ry={10} />
        ))}
        <Fig.Point at={[0, 0]} radius={5} tone="accent" />
      </g>
    </>
  )
}

export function Intent() {
  return (
    <>
      <Fig.Path d="M43 39L79 20L115 39V75L79 94L43 75ZM43 39L79 58L115 39M79 58V94M61 30L97 49V59" />
      <Fig.Path d="M98 41H139V92H98Z" fill={tint} tone="accent" />
      <Fig.Path
        d="M106 54H130M106 63H125M106 72H130M106 81H118"
        tone="accent"
        strokeWidth={2}
      />
    </>
  )
}

export function Oracles() {
  return (
    <>
      <Fig.Guide from={[27, 55]} to={[154, 55]} dashed />
      {[24, 68].map((y) => (
        <Fig.Path
          key={y}
          d={`M30 ${y + 18}h19v-18h22v18h12v-9h19v9h12`}
          strokeWidth={2}
        />
      ))}
      <Fig.Path d="M121 33H134V77H121" tone="muted" />
      <Fig.Point at={[134, 55]} radius={14} tone="accent" open fill={tint} />
      <Fig.Path d="M127 55l5 5 9-10" tone="accent" strokeWidth={2.5} />
    </>
  )
}

export function Devtools() {
  return (
    <>
      <Fig.Path d="M34 19H146V91H34ZM34 32H146M78 32V91M42 25H45M51 25H54" />
      <Fig.Path d="M43 45H62M49 56H70M49 67H65M43 78H55" />
      <Fig.Path
        d="M86 63H95L103 45L115 78L123 55L128 63H138"
        tone="accent"
        strokeWidth={2.5}
      />
    </>
  )
}

export function Config() {
  return (
    <>
      {[113, 64, 96].map((x, i) => (
        <g key={x} transform={`translate(0 ${28 + 27 * i})`}>
          <Fig.Path d="M37 0H143" />
          <Fig.Path d={`M37 0H${x}`} tone="accent" strokeWidth={3} />
          <Fig.Point
            at={[x, 0]}
            radius={7}
            open
            tone="accent"
            fill={tint}
            strokeWidth={2}
          />
        </g>
      ))}
    </>
  )
}

export function CLI() {
  return (
    <>
      <Fig.Path d="M34 19H146V91H34ZM34 34H146" />
      {[44, 52, 60].map((x) => (
        <Fig.Point key={x} at={[x, 26]} radius={1.6} />
      ))}
      <Fig.Path d="M52 49L66 62L52 75M78 75H101" strokeWidth={3} tone="accent" />
    </>
  )
}
