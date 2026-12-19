import * as Fig from '@understudy-build/figure/react'
import { LiveFigure } from '~/components/LiveFigure'

const paper = 'var(--fig-paper)'
const accent = 'var(--fig-accent)'

function Tab({ name, at: [x, y] }: { name: string; at: Fig.Point }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Fig.Path d="M-65 -24H65V24H-65ZM-65 -10H65" fill={paper} />
      {[-57, -50, -43].map((cx) => (
        <Fig.Point key={cx} at={[cx, -17]} radius={1.7} tone="muted" />
      ))}
      <Fig.Text at={[0, 7]}>{name}</Fig.Text>
    </g>
  )
}

export function RoutesFigure({ figure }: { figure?: string }) {
  return (
    <LiveFigure figure={figure} caption="One tab, two destinations">
      <div className="mx-auto max-w-lg">
        <Fig.Figure
          viewBox={[0, 0, 380, 226]}
          theme={{ fontSize: 15 }}
          label="A preview tab loads HTML, API calls, login and workers from the real app. Only JavaScript, CSS and lazy chunks load from the PR build on the preview CDN."
        >
          <Fig.Guide from={[190, 0]} to={[190, 226]} dashed />
          <Tab at={[190, 40]} name="Preview tab" />
          <Fig.Path d="M190 64V80H95V98" />
          <Fig.Path d="M190 64V80H285V98" tone="accent" strokeWidth={2} />
          <Fig.Point at={[190, 80]} radius={4} />
          <Fig.Text at={[95, 114]}>HTML, API,</Fig.Text>
          <Fig.Text at={[95, 133]}>login, workers</Fig.Text>
          <Fig.Text at={[285, 114]}>App JS, CSS,</Fig.Text>
          <Fig.Text at={[285, 133]}>lazy chunks</Fig.Text>
          <Fig.Arrow from={[95, 149]} to={[95, 172]} />
          <Fig.Arrow from={[285, 149]} to={[285, 172]} tone="accent" strokeWidth={2} />
          <Fig.Path d="M14 174H176V210H14Z" />
          <Fig.Path
            d="M204 174H366V210H204Z"
            tone="accent"
            fill="var(--accent-soft)"
            strokeWidth={1.5}
          />
          <Fig.Text at={[95, 192]}>Real app</Fig.Text>
          <Fig.Text at={[285, 192]}>PR build</Fig.Text>
        </Fig.Figure>
      </div>
    </LiveFigure>
  )
}

const servers = ['A', 'B', 'C']
export function WorktreesFigure({ figure }: { figure?: string }) {
  return (
    <LiveFigure figure={figure} caption="One port and one tab per worktree">
      <div className="mx-auto max-w-xl">
        <Fig.Figure
          viewBox={[0, 0, 430, 310]}
          theme={{ fontSize: 17 }}
          label="Each worktree runs pnpm dev. Each tab redirects its app bundles to the matching localhost port. All three load the page, API and login from the same hosted app."
        >
          {servers.map((name, i) => {
            const y = 76 + i * 64
            return (
              <g key={name}>
                <Fig.Guide from={[8, y]} to={[422, y]} dashed />
                <Fig.Text at={[80, y - 11]}>Worktree {name}</Fig.Text>
                <Fig.Text at={[80, y + 10]} tone="muted">
                  localhost:{8080 + i}
                </Fig.Text>
                <Fig.Arrow from={[158, y]} to={[200, y]} tone="accent" strokeWidth={2} />
                <Tab at={[270, y]} name={`Tab ${name}`} />
                <Fig.Path d={`M335 ${y}H388`} />
                <Fig.Point at={[388, y]} radius={4} />
              </g>
            )
          })}
          <Fig.Path d="M388 76V232H215" />
          <Fig.Arrow from={[215, 232]} to={[215, 250]} />
          <Fig.Text at={[215, 266]}>One hosted app</Fig.Text>
          <Fig.Text at={[215, 288]} tone="muted">
            Page, API, login
          </Fig.Text>
          <Fig.Text at={[80, 23]} tone="muted">
            pnpm dev
          </Fig.Text>
          <Fig.Text at={[270, 23]} tone="muted">
            Bundle rules
          </Fig.Text>
        </Fig.Figure>
      </div>
    </LiveFigure>
  )
}

const steps = [
  'Open the CI run',
  'Download the rule',
  'Import the rule',
  'Enable it',
  'Hard-refresh the page',
  'Disable it later',
]
export function ReviewFigure({ figure }: { figure?: string }) {
  return (
    <LiveFigure figure={figure} caption="Six steps against one click">
      <div className="mx-auto max-w-lg">
        <Fig.Figure
          viewBox={[0, 0, 386, 286]}
          theme={{ fontSize: 15 }}
          label={`Requestly: ${steps.join(', ')}. Extension: click Ready in the PR comment.`}
        >
          <Fig.Path d="M32 58V248" tone="muted" />
          <Fig.Guide from={[256, 14]} to={[256, 272]} dashed />
          <Fig.Text at={[16, 24]} attrs={{ 'text-anchor': 'start', 'font-weight': 600 }}>
            Requestly
          </Fig.Text>
          <Fig.Text at={[321, 24]} attrs={{ 'font-weight': 600 }}>
            Extension
          </Fig.Text>
          {steps.map((step, i) => (
            <g key={step} transform={`translate(32 ${58 + i * 38})`}>
              <Fig.Point at={[0, 0]} open radius={13} />
              <Fig.Text at={[0, 0]}>{i + 1}</Fig.Text>
              <Fig.Text at={[23, 0]} attrs={{ 'text-anchor': 'start' }}>
                {step}
              </Fig.Text>
            </g>
          ))}
          <Fig.Point at={[321, 58]} radius={14} tone="accent" />
          <Fig.Text at={[321, 58]} fill="var(--accent-ink)">
            1
          </Fig.Text>
          <Fig.Text at={[321, 96]}>Click Ready</Fig.Text>
          <Fig.Text at={[321, 116]}>in the PR</Fig.Text>
          <Fig.Text at={[321, 136]}>comment</Fig.Text>
        </Fig.Figure>
      </div>
    </LiveFigure>
  )
}

export function DistributionFigure({ figure }: { figure?: string }) {
  return (
    <LiveFigure figure={figure} caption="From a merge to every laptop">
      <div className="mx-auto max-w-xl">
        <Fig.Figure
          viewBox={[0, 0, 408, 218]}
          theme={{ fontSize: 16 }}
          label="A merge on main triggers CI to sign the extension. The internal distribution pipeline installs and updates it automatically in every company browser."
        >
          <Fig.Guide from={[0, 46]} to={[408, 46]} dashed />
          <Fig.Path d="M33 36H104M33 56H55Q65 56 74 36" />
          {[
            [33, 36],
            [33, 56],
            [84, 36],
          ].map(([x, y]) => (
            <Fig.Point key={x + '-' + y} at={[x, y]} open radius={5} />
          ))}
          <Fig.Point at={[84, 36]} tone="accent" radius={4} />
          <Fig.Arrow from={[115, 46]} to={[166, 46]} />
          <Fig.Path
            d="M181 33L204 20L227 33V59L204 72L181 59ZM181 33L204 46L227 33M204 46V72M192 26L215 39V48"
            fill={paper}
          />
          <Fig.Path d="M219 60l5 5 11 -14" strokeWidth={3} stroke={accent} />
          <Fig.Arrow from={[243, 46]} to={[288, 46]} />
          {[-1, 0, 1].map((i) => (
            <g key={i}>
              <Fig.Path d={`M315 46H325L340 ${46 + 18 * i}H365`} />
              <Fig.Point
                at={[365, 46 + 18 * i]}
                radius={5}
                open
                tone="accent"
                strokeWidth={2}
              />
            </g>
          ))}
          <Fig.Point at={[309, 46]} radius={6} />
          <Fig.Text at={[66, 93]}>Merge on</Fig.Text>
          <Fig.Text at={[66, 113]}>main</Fig.Text>
          <Fig.Text at={[204, 93]}>CI signs</Fig.Text>
          <Fig.Text at={[204, 113]}>the package</Fig.Text>
          <Fig.Text at={[340, 93]}>Internal</Fig.Text>
          <Fig.Text at={[340, 113]}>distribution</Fig.Text>
          <Fig.Path d="M340 127V148H68" tone="accent" />
          {[68, 204, 340].map((x) => (
            <Fig.Arrow key={x} from={[x, 148]} to={[x, 170]} tone="accent" />
          ))}
          <Fig.Text at={[204, 193]}>Every company browser · Auto-updates</Fig.Text>
        </Fig.Figure>
      </div>
    </LiveFigure>
  )
}
