import * as Fig from '@understudy-build/figure/react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { useHydrated } from '~/hooks/useHydrated'
import { LiveFigure } from '~/components/LiveFigure'

const size = 64
const entries = [
  ['art', 42],
  ['rat', 17],
  ['dog', 8],
] as const

// Match hashingFn in the article, including UTF-16 code units.
export function hash(key: string) {
  let sum = 0
  for (let i = 0; i < key.length; i++) sum += key.charCodeAt(i)
  return { sum, index: (3 * sum) % size }
}

export const buckets = Array.from({ length: size }, (_, i) =>
  entries.filter(([key]) => hash(key).index === i),
)
export function cell(index: number): Fig.Point {
  return [38 + (index % 8) * 24, 42 + Math.floor(index / 8) * 24]
}

const grid = (
  <>
    <Fig.Path d="M22 26H222V226H22Z" />
    {Array.from({ length: 8 }, (_, i) => (
      <g key={i}>
        <Fig.Guide from={cell(i)} to={cell(i + 56)} />
        <Fig.Guide from={cell(i * 8)} to={cell(i * 8 + 7)} />
      </g>
    ))}
    {buckets.map((bucket, i) => (
      <Fig.Point key={i} at={cell(i)} open={!bucket.length} radius={6} tone="muted" />
    ))}
    <Fig.Text at={[122, 245]} tone="muted">
      00 → 63
    </Fig.Text>
  </>
)

export function HashFigure({ figure }: { figure?: string }) {
  const [key, setKey] = useState('rat')
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const { index, sum } = hash(key)
  const bucket = buckets[index]
  const [x, y] = cell(index)
  const found = bucket.find(([name]) => name === key)
  const result = found ? found[1] : 'null'
  return (
    <LiveFigure
      figure={figure}
      label="Hash table lookup"
      caption="The keys art and rat share bucket 21. A lookup checks the keys in that bucket to find the right value."
    >
      <div className="mx-auto max-w-xl">
        <Fig.Figure
          viewBox={[0, 0, 480, 264]}
          theme={{ fontSize: 18 }}
          label={`Bucket ${index}. ${bucket.map(([name, value]) => name + ' maps to ' + value).join(', ') || 'Empty'}.`}
        >
          {grid}
          <motion.line
            initial={false}
            animate={{ x1: x, y1: y }}
            x2="355"
            y2="126"
            stroke="var(--accent)"
            strokeDasharray="4 4"
            strokeWidth={2}
            transition={{ duration: reduced ? 0 : 0.22 }}
          />
          <motion.g
            initial={false}
            animate={{ x, y }}
            transition={{ duration: reduced ? 0 : 0.22 }}
          >
            <Fig.Point at={[0, 0]} radius={10} open tone="accent" strokeWidth={2} />
            <Fig.Point at={[0, 0]} radius={6} tone="accent" />
          </motion.g>
          <Fig.Point at={[355, 126]} radius={96} open />
          <Fig.Text at={[355, 56]} tone="muted">
            #{index}
          </Fig.Text>
          {bucket.length === 0 && <Fig.Text at={[355, 126]}>Empty</Fig.Text>}
          {bucket.map(([name, value], i) => (
            <g
              key={name}
              transform={`translate(355 ${126 + (i - (bucket.length - 1) / 2) * 44})`}
            >
              {name === key && (
                <Fig.Path
                  d="M-72 -19H72V19H-72Z"
                  fill="var(--accent-soft)"
                  tone="accent"
                />
              )}
              <Fig.Text at={[0, 0]}>
                {name} → {value}
              </Fig.Text>
            </g>
          ))}
        </Fig.Figure>
      </div>
      <div className="border-line bg-panel-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t p-3 text-xs">
        <label className="flex items-center gap-2">
          Key
          <input
            className="bg-panel border-line-strong min-h-10 w-28 border px-2"
            value={key}
            maxLength={24}
            disabled={!hydrated}
            autoCapitalize="none"
            spellCheck={false}
            onChange={(event) => setKey(event.currentTarget.value)}
          />
        </label>
        {hydrated && (
          <div className="flex gap-1">
            {['art', 'rat', 'tar', 'dog'].map((example) => (
              <button
                type="button"
                className="border-line-strong hover:border-accent aria-pressed:bg-accent-soft aria-pressed:border-accent min-h-10 cursor-pointer border px-2"
                key={example}
                aria-pressed={key === example}
                onClick={() => setKey(example)}
              >
                {example}
              </button>
            ))}
          </div>
        )}
      </div>
      <output className="border-line flex flex-wrap justify-around gap-2 border-t px-3 py-3 text-xs">
        <span>
          {sum} × 3 % {size} = {index}
        </span>
        <span className="break-all">
          get({JSON.stringify(key)}) → {result}
        </span>
      </output>
    </LiveFigure>
  )
}
