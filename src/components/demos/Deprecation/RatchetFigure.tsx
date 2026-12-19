import * as Fig from '@understudy-build/figure/react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

const snapshot = { LegacyButton: 4, LegacyMenu: 5 }
const pullRequest = { LegacyButton: 5, LegacyMenu: 3 }
const names = ['LegacyButton', 'LegacyMenu'] as const
const limit = 8
const button =
  'bg-panel border-line-strong hover:enabled:border-accent min-h-10 cursor-pointer border px-3 disabled:cursor-default disabled:opacity-50'

function Files({ count, row }: { count: number; row: 'Snapshot' | 'PR' }) {
  const reduced = useReducedMotion()
  const color = row === 'Snapshot' ? 'var(--fg-muted)' : 'var(--accent)'
  return (
    <g transform={`translate(0 ${row === 'Snapshot' ? 26 : 72})`}>
      <Fig.Text at={[8, 0]} attrs={{ 'text-anchor': 'start' }}>
        {row}
      </Fig.Text>
      {Array.from({ length: limit }, (_, i) => (
        <g key={i} transform={`translate(${105 + i * 26} 0)`}>
          <Fig.Path d="M-9 -12H2L9 -5V12H-9Z" stroke="var(--line-strong)" />
          <motion.path
            d="M-9 -12H2L9 -5V12H-9Z"
            initial={false}
            animate={{ opacity: i < count ? 1 : 0 }}
            fill={color}
            stroke={color}
            transition={{ duration: reduced ? 0 : 0.18 }}
          />
          <Fig.Path
            d="M2 -12V-5H9"
            stroke={i < count ? 'var(--panel)' : 'var(--line-strong)'}
          />
        </g>
      ))}
      <Fig.Text at={[318, 0]} attrs={{ 'font-weight': 600 }}>
        {count}
      </Fig.Text>
    </g>
  )
}

export function RatchetFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const [committed, commit] = useState(snapshot)
  const [counts, update] = useState(pullRequest)
  const increases = names.filter((name) => counts[name] > committed[name])
  const total = (files: typeof snapshot) =>
    names.reduce((sum, name) => sum + files[name], 0)
  const same = names.every((name) => counts[name] === committed[name])
  return (
    <LiveFigure figure={figure} caption="How the ratchet decides">
      <div className="@container text-xs">
        <div className="border-line border-b px-4 py-3 leading-relaxed">
          Illustrative example. CI counts importing files for each export in the PR. If
          any count exceeds the one committed on the branch, CI fails. Otherwise it
          passes.
        </div>
        <div className="divide-line grid divide-y @2xl:grid-cols-2 @2xl:divide-x @2xl:divide-y-0">
          {names.map((name) => {
            const count = counts[name]
            const delta = count - committed[name]
            return (
              <div className="min-w-0 px-3 py-4" key={name}>
                <div className="flex items-center justify-between">
                  <span className="font-bold">{name}</span>
                  <span>
                    {delta > 0 ? '+' : ''}
                    {delta} {Math.abs(delta) === 1 ? 'file' : 'files'}
                  </span>
                </div>
                <div className="mx-auto max-w-sm py-2">
                  <Fig.Figure
                    viewBox={[0, 0, 336, 98]}
                    theme={{ fontSize: 16 }}
                    label={`${name}. Committed snapshot: ${committed[name]}. Importing files in the PR: ${count}.`}
                  >
                    <Fig.Guide from={[8, 49]} to={[328, 49]} dashed />
                    <Files count={committed[name]} row="Snapshot" />
                    <Files count={count} row="PR" />
                  </Fig.Figure>
                </div>
                {hydrated && (
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      className={button}
                      aria-label={`− 1 file importing ${name}`}
                      disabled={count === 0}
                      onClick={() => update({ ...counts, [name]: count - 1 })}
                    >
                      − 1 file
                    </button>
                    <button
                      type="button"
                      className={button}
                      aria-label={`+ 1 file importing ${name}`}
                      disabled={count === limit}
                      onClick={() => update({ ...counts, [name]: count + 1 })}
                    >
                      + 1 file
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <output className="bg-panel-2 border-line block border-y px-4 py-3 text-center leading-relaxed">
          {increases.length ? (
            <>
              <strong>CI fails.</strong> Usage rose for {increases.join(' and ')}.{' '}
              {total(counts) < total(committed) && (
                <span>
                  Total usages fell from {total(committed)} to {total(counts)}.
                </span>
              )}
            </>
          ) : (
            <>
              <strong>CI passes.</strong> No export gained an importing file.
            </>
          )}
        </output>
        <div className="flex flex-col items-center gap-3 px-4 py-3 @2xl:flex-row">
          <span className="text-muted leading-relaxed">
            Running the check locally rewrites the snapshot. Committing it sets the new
            baseline for CI.
          </span>
          {hydrated && (
            <div className="flex shrink-0 flex-wrap justify-center gap-2">
              <button
                type="button"
                className={button}
                disabled={same}
                onClick={() => commit(counts)}
              >
                Simulate commit
              </button>
              <button
                type="button"
                className={button}
                onClick={() => {
                  update(pullRequest)
                  commit(snapshot)
                }}
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>
    </LiveFigure>
  )
}
