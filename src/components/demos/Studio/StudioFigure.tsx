import * as Fig from '@understudy-build/figure/react'
import { LiveFigure } from '~/components/LiveFigure'

const pipelines = {
  native: {
    caption: 'Two scene engines feeding one shared GPU post chain and ffmpeg encoder',
    label:
      'LensEngine ray-casts a laptop into linear color with signed blur in alpha. StageEngine rasterizes cards into color and blur targets and packs them. Both feed PostChain. 2D titles bypass the blur and finish and join in sRGB. GPU-packed NV12 frames cross a four-slot staging ring into ffmpeg using VideoToolbox or x264.',
    overlay: '2D titles',
    encoder: 'VideoToolbox / x264',
  },
  hybrid: {
    caption:
      "Hybrid architecture pairing Chrome and code-mode scripts with studio's GPU pipeline",
    label:
      'Chrome and Playwright feed recorded UI to LensEngine for device shells and StageEngine for cards, wipes and cursor effects, or raw RGBA to PipeEngine. Scripts send per-frame NDJSON motion to StageEngine on stdin. All three share PostChain for depth of field, finish, transparent HTML overlays in sRGB and GPU NV12 packing. VideoToolbox encodes in ffmpeg before studio qc.',
    overlay: 'HTML HUD',
    encoder: 'VideoToolbox → studio qc',
  },
}

function Sources({ hybrid }: { hybrid: boolean }) {
  const lens = hybrid ? 77 : 112
  const stage = hybrid ? 216 : 306
  return (
    <>
      {hybrid && (
        <>
          <Fig.Text at={[216, -95]}>Chrome + Playwright</Fig.Text>
          <Fig.Path d="M216 -81V-71H77V-48M216 -71H355V-48" />
          <Fig.Arrow from={[216, -71]} to={[216, -33]} />
          <Fig.Arrow from={[77, -51]} to={[77, -33]} />
          <Fig.Arrow from={[355, -51]} to={[355, -33]} />
          <Fig.Text at={[135, -52]} tone="muted">
            Video
          </Fig.Text>
          <Fig.Text at={[293, -52]} tone="muted">
            RGBA
          </Fig.Text>
          <g transform="translate(355 0)">
            {[-6, 0, 6].map((offset) => (
              <Fig.Path
                key={offset}
                d={`M${offset - 21} ${offset - 13}h42v26h-42Z`}
                fill="var(--fig-paper)"
              />
            ))}
            <Fig.Path d="M0 -1l12 7 -12 7Z" tone="accent" fill="var(--fig-accent)" />
            <Fig.Text at={[0, 39]}>PipeEngine</Fig.Text>
            <Fig.Text at={[0, 60]} tone="muted">
              Raw pixels
            </Fig.Text>
          </g>
        </>
      )}
      <g transform={`translate(${lens} 0)`}>
        <Fig.Path d="M-26 13V-19H26V13ZM-26 13L-35 20H35L26 13M-7 16H7" />
        <Fig.Path d="M-21 -14H21V8H-21Z" tone="accent" fill="var(--accent-soft)" />
        <Fig.Text at={[0, 39]}>LensEngine</Fig.Text>
        <Fig.Text at={[0, 60]} tone="muted">
          3D laptop
        </Fig.Text>
      </g>
      <g transform={`translate(${stage} 0)`}>
        <Fig.Path d="M-28 -11L17 -21V8L-28 18Z" fill="var(--fig-paper)" />
        <Fig.Path d="M-15 -6L28 -15V13L-15 22Z" tone="accent" fill="var(--accent-soft)" />
        <Fig.Path d="M7 -10V17" tone="accent" strokeWidth={2} />
        <Fig.Text at={[0, 39]}>StageEngine</Fig.Text>
        <Fig.Text at={[0, 60]} tone="muted">
          Cards, wipes
        </Fig.Text>
      </g>
      <Fig.Path d={`M${lens} 76V117H${hybrid ? 355 : stage}V76`} />
      {hybrid && (
        <>
          <Fig.Path d="M216 76V117" />
          <Fig.Text at={[146, -15]} tone="accent">
            NDJSON
          </Fig.Text>
          <Fig.Arrow from={[120, 0]} to={[181, 0]} tone="accent" />
        </>
      )}
      <Fig.Point at={[156, 117]} radius={4} />
      <Fig.Arrow from={[156, 117]} to={[156, 143]} />
    </>
  )
}

export function StudioFigure({
  figure,
  mode,
}: {
  figure?: string
  mode: keyof typeof pipelines
}) {
  const { caption, label, overlay, encoder } = pipelines[mode]
  const hybrid = mode === 'hybrid'
  return (
    <LiveFigure figure={figure} caption={caption}>
      <div className="mx-auto max-w-xl">
        <Fig.Figure
          viewBox={hybrid ? [0, -122, 432, 536] : [0, -38, 432, 452]}
          theme={{ fontSize: 16 }}
          label={label}
        >
          <Sources hybrid={hybrid} />
          <Fig.Path d="M30 146H282V292H30Z" fill="var(--accent-soft)" tone="accent" />
          <Fig.Text at={[156, 168]} attrs={{ 'font-weight': 700 }}>
            PostChain
          </Fig.Text>
          <Fig.Text at={[156, 197]}>Mips · Half-res DoF</Fig.Text>
          <Fig.Text at={[156, 220]}>Film finish</Fig.Text>
          <Fig.Text at={[156, 243]}>sRGB composite</Fig.Text>
          <Fig.Text at={[156, 266]}>GPU → NV12</Fig.Text>
          <Fig.Path
            d={hybrid ? 'M355 -71H412V154H355V171' : 'M306 86H355V171'}
            tone="accent"
            strokeWidth={2}
          />
          <Fig.Point at={hybrid ? [355, -71] : [306, 86]} radius={4} tone="accent" />
          <Fig.Path
            d="M343 194V180H367V194M355 180V207M347 207H363"
            tone="accent"
            strokeWidth={2}
          />
          <Fig.Text at={[355, 226]}>{overlay}</Fig.Text>
          <Fig.Arrow from={[355, 243]} to={[285, 243]} tone="accent" strokeWidth={2} />
          <Fig.Path d="M156 292V304H216V311" />
          {[0, 1, 2, 3].map((i) => (
            <Fig.Path
              key={i}
              d={`M${50 + i * 21} 319h17v18h-17Z`}
              tone="accent"
              fill={i === 0 ? 'var(--fig-accent)' : 'none'}
            />
          ))}
          <Fig.Text at={[259, 328]}>4-slot staging ring</Fig.Text>
          <Fig.Arrow from={[216, 345]} to={[216, 365]} />
          <Fig.Text at={[216, 386]}>ffmpeg · {encoder}</Fig.Text>
        </Fig.Figure>
      </div>
    </LiveFigure>
  )
}
