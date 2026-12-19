import * as Fig from '@understudy-build/figure/react'
import { LiveFigure } from '~/components/LiveFigure'

const question =
  'bg-panel-2 border-line-strong flex items-center justify-center border px-2 py-3 font-semibold'
const result =
  'bg-accent-soft border-accent flex flex-col items-center justify-center border px-1 py-2 @[28rem]:px-2'

function Down({ answer }: { answer: 'Yes' | 'No' }) {
  return (
    <div className="relative flex h-12 items-center justify-center">
      <div className="w-4">
        <Fig.Figure viewBox={[0, 0, 16, 48]} label="">
          <Fig.Arrow from={[8, 0]} to={[8, 46]} strokeWidth={1.5} />
        </Fig.Figure>
      </div>
      <span className="text-muted absolute left-1/2 ml-2 text-xs">{answer}</span>
    </div>
  )
}

function Outcomes({ yes, no }: { yes: string; no: string }) {
  return (
    <div className="relative grid grid-rows-2 gap-2 pt-2 pl-2 @[38rem]:grid-cols-2 @[38rem]:grid-rows-none @[38rem]:gap-0 @[38rem]:p-0">
      <div className="absolute top-0 bottom-[calc(25%-0.25rem)] left-0 w-px bg-current @[38rem]:hidden" />
      <div className="absolute inset-x-1/4 top-4 hidden h-px bg-current @[38rem]:block" />
      <div className="absolute left-1/2 hidden h-4 w-px bg-current @[38rem]:block" />
      {(['Yes', 'No'] as const).map((answer) => (
        <div key={answer} className="relative flex flex-col @[38rem]:px-1 @[38rem]:pt-4">
          <div className="hidden @[38rem]:block">
            <Down answer={answer} />
          </div>
          <div className="absolute top-1/2 -left-2 h-px w-2 bg-current @[38rem]:hidden" />
          <div className={result + ' flex-1'}>
            <span className="text-accent mb-1 font-semibold @[38rem]:hidden">
              {answer}
            </span>
            {answer === 'Yes' ? yes : no}
          </div>
        </div>
      ))}
    </div>
  )
}

export function TriageFigure({ figure }: { figure?: string }) {
  return (
    <LiveFigure figure={figure} caption="Triage order for a new rule">
      <div
        className="@container [--fig-paper:transparent]"
        role="img"
        aria-label="If a type or shared component can prevent a mistake, build the rule into it. Otherwise, can a linter, boundary check or test catch it? If so, block every violation in CI unless existing code already breaks the rule. In that case, use a ratchet to block only new violations. If not, add a runtime check to the verification skill when an agent can verify it. Leave the rest to guidance or human review."
      >
        <div
          aria-hidden="true"
          className="grid grid-cols-2 gap-x-2 p-2 text-center text-xs leading-relaxed text-balance @[28rem]:gap-x-5 @[28rem]:p-5 @[42rem]:text-sm"
        >
          <div className="col-span-2 grid grid-cols-[1fr_2.5rem_1fr] @[28rem]:grid-cols-[1fr_4rem_1fr]">
            <div className={question}>
              Can a type or shared component prevent the mistake?
            </div>
            <div className="relative flex items-center">
              <span className="text-muted absolute inset-x-0 bottom-1/2 mb-1 text-xs">
                Yes
              </span>
              <Fig.Figure viewBox={[0, 0, 44, 12]} label="">
                <Fig.Arrow from={[0, 6]} to={[42, 6]} strokeWidth={1.2} />
              </Fig.Figure>
            </div>
            <div className={result}>Build the rule into the type or component.</div>
            <Down answer="No" />
          </div>
          <div className={question + ' col-span-2'}>
            Can a linter, boundary check or test catch it?
          </div>
          <Down answer="Yes" />
          <Down answer="No" />
          <div className={question}>Does existing code already break the rule?</div>
          <div className={question}>Can an agent verify it in the running app?</div>
          <Outcomes
            yes="Use a ratchet. Fail CI only for new violations."
            no="Block every violation in CI."
          />
          <Outcomes
            yes="Add the check to the verification skill."
            no="Leave it to guidance or human review."
          />
        </div>
      </div>
    </LiveFigure>
  )
}
