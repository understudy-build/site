import * as Fig from '@understudy-build/figure/react'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'

const questions = [
  {
    rule: 'Types',
    code: 'function publish(post: Draft)',
    question: 'Does publish accept only drafts?',
  },
  {
    rule: 'Shared dialog',
    code: '<ConfirmDialog onConfirm={save}>',
    question: 'Does Escape close the dialog without publishing?',
  },
  {
    rule: 'CI lint rule',
    code: "<Button>{t('publish')}</Button>",
    question: 'Does the button use a translation key?',
  },
  {
    rule: 'Browser test',
    code: 'await feed.refresh()',
    question: 'Does the post appear in the feed after publishing?',
  },
  {
    rule: null,
    code: 'await notifyAllSubscribers(post)',
    question: 'Should every subscriber get an email immediately?',
  },
] as const

type Question = (typeof questions)[number]
type Rule = NonNullable<Question['rule']>

function Fragment({ code, covered }: { code: string; covered: boolean }) {
  const reduced = useReducedMotion()
  const transition = { duration: reduced ? 0 : 0.32 }
  const hatch = useId()
  const leader = 'M304 25H316V42H362'
  return (
    <div className="relative self-stretch @[38rem]:self-center [&_svg]:absolute [&_svg]:h-full! @[38rem]:[&_svg]:static @[38rem]:[&_svg]:h-auto!">
      <Fig.Figure
        viewBox={[0, 0, 370, 84]}
        label={code}
        theme={{ fontSize: 13 }}
        attrs={{ preserveAspectRatio: 'none' }}
      >
        <defs>
          <pattern
            id={hatch}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <path d="M0 0V5" stroke="var(--fg-muted)" strokeWidth={1.5} />
          </pattern>
        </defs>
        <motion.rect
          initial={false}
          animate={{ opacity: covered ? 0.6 : 0 }}
          transition={transition}
          stroke="none"
          x={8}
          y={21}
          width={10}
          height={42}
          fill={`url(#${hatch})`}
        />
        <Fig.Guide from={[13, 0]} to={[13, 84]} />
        <g transform={`scale(${code.length / 25} 1)`}>
          <Fig.Path
            d="M25 7h28m6 0h44m6 0h13M42 14h60m5 0h19m5 0h37M42 70h27m6 0h61m6 0h16M25 77h18m6 0h29"
            tone="muted"
            strokeWidth={3}
            opacity={0.45}
          />
        </g>
        <Fig.Path d={leader} tone="muted" />
        <motion.g
          initial={false}
          animate={{ opacity: covered ? 0 : 1 }}
          transition={transition}
        >
          <rect
            x={13}
            y={21}
            width={291}
            height={42}
            stroke="var(--accent)"
            fill="var(--accent-soft)"
          />
          <path d="M13 21V63" stroke="var(--accent)" strokeWidth={4} />
        </motion.g>
        <motion.path
          d={leader}
          stroke="var(--accent)"
          strokeLinecap="butt"
          strokeWidth={2}
          fill="none"
          initial={false}
          animate={{ pathLength: covered ? 0 : 1 }}
          transition={transition}
        />
        <Fig.Point
          at={[362, 42]}
          radius={4}
          tone={covered ? 'muted' : 'accent'}
          open={covered}
        />
        <g className="hidden @[38rem]:block">
          <Fig.Text
            at={[25, 42]}
            attrs={{ 'text-anchor': 'start' }}
            tone={covered ? 'muted' : 'ink'}
          >
            {code}
          </Fig.Text>
        </g>
        <g className="@[38rem]:hidden" transform={`scale(${code.length / 32} 1)`}>
          <Fig.Path
            d="M28 31h36m10 0h80m9 0h31M44 42h24m10 0h63m10 0h38m10 0h58M28 53h38m9 0h48"
            strokeWidth={4}
            tone={covered ? 'muted' : 'accent'}
          />
        </g>
      </Fig.Figure>
    </div>
  )
}

export function ReviewFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const [enabled, setEnabled] = useState<Rule[]>(['Types', 'Shared dialog'])
  const remaining = questions.length - enabled.length

  return (
    <LiveFigure figure={figure} caption="The shrinking review surface">
      <div className="@container text-xs">
        <div className="bg-panel-2 border-line flex flex-wrap items-baseline justify-between gap-2 border-b px-3 py-3 @[32rem]:px-5 @[38rem]:text-sm">
          <strong>PR · Publish a draft</strong>
          <output>
            {remaining} of {questions.length} left for review
          </output>
        </div>
        <p className="text-muted px-3 pt-3 @[32rem]:px-5">
          {hydrated && 'Toggle the safeguards. '}Violet marks questions for the reviewer.
        </p>
        <div className="py-2">
          {questions.map(({ rule, question, code }) => {
            const covered = rule !== null && enabled.includes(rule)
            return (
              <div
                key={code}
                className="grid min-h-20 grid-cols-[32%_1fr] items-center gap-2 pr-3 pl-2 @[32rem]:grid-cols-[48%_1fr] @[32rem]:gap-4 @[32rem]:px-4"
              >
                <Fragment code={code} covered={covered} />
                <div className="py-2 leading-relaxed @[38rem]:text-sm">
                  {rule === null ? (
                    <strong className="text-accent block py-1">Human judgment</strong>
                  ) : hydrated ? (
                    <label className="flex min-h-8 cursor-pointer items-center gap-2 py-1 font-semibold">
                      <input
                        type="checkbox"
                        className="accent-accent size-4 cursor-pointer"
                        checked={covered}
                        onChange={() =>
                          setEnabled(
                            covered
                              ? enabled.filter((r) => r !== rule)
                              : [...enabled, rule],
                          )
                        }
                      />
                      {rule}
                    </label>
                  ) : (
                    <strong className="block py-1">
                      {covered ? rule : 'Human review'}
                    </strong>
                  )}
                  <p className={covered ? 'text-muted' : undefined}>
                    <span className="sr-only">
                      {covered ? 'Covered. ' : 'For review. '}
                    </span>
                    {question}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </LiveFigure>
  )
}
