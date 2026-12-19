import * as Fig from '@understudy-build/figure/react'
import { LiveFigure } from '~/components/LiveFigure'
import * as Drawings from './TanStackDrawings'

const libraries = [
  { name: 'Query', purpose: 'Fetch and cache data', color: 'var(--cat-react)' },
  { name: 'Table', purpose: 'Sort and filter rows', color: 'var(--cat-career)' },
  { name: 'Router', purpose: 'Match URLs to views', color: 'var(--cat-oss)' },
  { name: 'Virtual', purpose: 'Render visible rows', color: 'var(--cat-architecture)' },
  { name: 'Charts', purpose: 'Plot data', color: 'var(--cat-animations)' },
  { name: 'Ranger', purpose: 'Select a range', color: 'var(--cat-graphql)' },
  { name: 'Start', purpose: 'Build full-stack apps', color: 'var(--cat-oss)' },
  { name: 'DB', purpose: 'Run live queries', color: 'var(--cat-animations)' },
  { name: 'Form', purpose: 'Validate form fields', color: 'var(--cat-career)' },
  { name: 'Store', purpose: 'Share reactive state', color: 'var(--cat-graphql)' },
  {
    name: 'Pacer',
    purpose: 'Limit how often work runs',
    color: 'var(--cat-architecture)',
  },
  { name: 'Hotkeys', purpose: 'Bind keyboard shortcuts', color: 'var(--cat-react)' },
  { name: 'AI', purpose: 'Stream AI responses', color: 'var(--cat-architecture)' },
  { name: 'Markdown', purpose: 'Parse and render Markdown', color: 'var(--cat-career)' },
  { name: 'Highlight', purpose: 'Highlight code syntax', color: 'var(--cat-oss)' },
  {
    name: 'Redact',
    purpose: 'Run React apps with a smaller runtime',
    color: 'var(--cat-career)',
  },
  {
    name: 'Intent',
    purpose: 'Ship agent skills with packages',
    color: 'var(--cat-graphql)',
  },
  {
    name: 'Oracles',
    purpose: 'Test behavior against a model',
    color: 'var(--cat-animations)',
  },
  { name: 'Devtools', purpose: 'Inspect app state', color: 'var(--cat-react)' },
  { name: 'Config', purpose: 'Standardize package builds', color: 'var(--cat-oss)' },
  { name: 'CLI', purpose: 'Scaffold projects', color: 'var(--cat-architecture)' },
] as const

export function TanStackFigure({ figure }: { figure?: string }) {
  return (
    <LiveFigure figure={figure} caption="TanStack libraries and tools in December 2026">
      <div className="@container">
        <ul className="bg-line grid grid-cols-2 gap-px text-center text-xs @[33rem]:grid-cols-3 @[44rem]:text-sm">
          {libraries.map(({ name, purpose, color }) => {
            const Drawing = Drawings[name]
            return (
              <li
                key={name}
                className="bg-panel last:col-span-2 @[33rem]:last:col-span-1"
              >
                <a
                  href={`https://tanstack.com/${name.toLowerCase()}/latest`}
                  className="group hover:bg-panel-2 block h-full px-1 pt-2 pb-3 focus-visible:-outline-offset-2 @[33rem]:pb-4"
                >
                  <div className="mx-auto max-w-[9rem]" aria-hidden="true">
                    <Fig.Figure
                      viewBox={[0, 0, 180, 110]}
                      label={name}
                      theme={{ accent: color, weight: 1.5 }}
                    >
                      <Drawing />
                    </Fig.Figure>
                  </div>
                  <div className="mt-1 font-semibold underline-offset-4 group-hover:underline group-focus-visible:underline @max-[18rem]:text-[0.6875rem] @max-[18rem]:tracking-tight">
                    TanStack {name}
                  </div>
                  <div className="text-muted mx-auto mt-1 max-w-[25ch] text-balance">
                    {purpose}
                  </div>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </LiveFigure>
  )
}
