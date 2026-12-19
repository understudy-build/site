import { motion, useReducedMotion } from 'motion/react'
import { memo } from 'react'
import type { eras } from './flow'

// Each column holds two percentage points. Only the ink counts toward a
// fractional square, so 0.2% fills a fifth of the first square.
const rows = [0, 1]

function extent(percent: number, row: number) {
  const columns = Math.floor(percent / rows.length)
  const fraction = Math.min(1, Math.max(0, (percent % rows.length) - row))
  return columns * 10 + fraction * 7
}

function Strip({ percent }: { percent: number }) {
  const reduced = useReducedMotion()
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 500 20"
      className="block min-h-4 w-full"
      preserveAspectRatio="none"
      stroke="currentColor"
      strokeWidth="7"
      strokeDasharray="7 3"
    >
      {rows.map((row) => (
        <g key={row} transform={`translate(1.5 ${row * 10 + 5})`}>
          <line x2="500" stroke="var(--fg-muted)" opacity="0.22" />
          <motion.line
            initial={false}
            animate={{ x2: extent(percent, row) }}
            transition={{ duration: reduced ? 0 : 0.4 }}
          />
        </g>
      ))}
    </svg>
  )
}

export const Defects = memo(function Defects({ era }: { era: (typeof eras)[number] }) {
  const { defective, catchRate, missed } = era.defects

  const readings = [
    {
      label: 'Changes with defects',
      base: 'changes',
      percent: defective,
      color: '',
    },
    {
      label: 'Caught in CI',
      base: 'defects',
      percent: catchRate,
      color: 'text-[#12775f] dark:text-[#75d8b8]',
    },
    {
      label: 'Slip through',
      base: 'changes',
      percent: missed,
      color: 'text-[#a34518] dark:text-[#ffab78]',
    },
  ]
  return (
    <div className="border-line mb-3 border-b pb-3 text-xs tabular-nums @[40rem]:text-sm">
      <p className="text-muted mb-2 text-xs">Illustrative · 1% per square</p>
      <dl className="grid gap-3">
        {readings.map(({ label, base, percent, color }) => (
          <div
            key={label}
            className={`grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1 @[40rem]:grid-cols-[11rem_1fr_9rem] ${color}`}
          >
            <dt>{label}</dt>
            <dd
              aria-hidden="true"
              className="col-span-2 row-start-2 @[40rem]:col-span-1 @[40rem]:row-auto"
            >
              <Strip percent={percent} />
            </dd>
            <dd className="text-right">
              <strong>{percent}%</strong> of {base}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
})
