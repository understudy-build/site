import * as Fig from '@understudy-build/figure/react'
import { motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'
import { gaussianSmoothing, getBBoxCenterX, getCropLeft } from './camera'
import { WALK_DEMO_META, WALK_FRAMES, type WalkFrameData } from './runwayData'
import { spriteTileStyle } from './view'
import { walkCenters } from './walk'
import styles from './review.css?inline'

const { width, height, targetWidth, cols, rows, spriteUrl, wrongPickFrames } =
  WALK_DEMO_META
const sources = wrongPickFrames.map((i) => WALK_FRAMES[i])
const between = (sources[0].index + sources[1].index) / 2

function crops(reviewed: ReadonlySet<number>) {
  const centers = walkCenters((frame) => reviewed.has(frame.index))
  return gaussianSmoothing(centers).map((center) => getCropLeft(center, targetWidth))
}

const original = crops(new Set())
const corrected = crops(new Set(wrongPickFrames))
// Smoothing has a wider support than the set of whole-pixel crops it actually changes.
const affected = WALK_FRAMES.filter(({ index }) => corrected[index] !== original[index])

const gold = '#ffda94'
const violet = 'var(--accent-on-dark)'
const theme = {
  paper: 'transparent',
  ink: '#f4f1e8',
  muted: '#bcb9b3',
  accent: 'var(--accent)',
  weight: 1,
  fontSize: 15,
}

function Subject({
  frame,
  reviewed,
  choose,
}: {
  frame: WalkFrameData
  reviewed: boolean
  choose: (reviewed: boolean) => void
}) {
  const hydrated = useHydrated()
  const number = frame.index + 1
  return (
    <div role="group" aria-label={`Frame ${number}`}>
      <div className="review-title">
        <span>Frame {number}</span>
        <span style={{ color: reviewed ? violet : gold }}>
          {reviewed ? 'Model' : 'Guest'}
        </span>
      </div>
      <div className="review-source" style={spriteTileStyle(frame.index, WALK_DEMO_META)}>
        {[0, frame.correctedBoxIndex].map((pick) => {
          const box = frame.boxes[pick]
          const model = pick !== 0
          const selected = model === reviewed
          const subject = model ? 'model' : 'guest'
          const score = box.score.toFixed(3)
          const Tag = hydrated ? 'button' : 'span'
          return (
            <Tag
              key={pick}
              className="review-box"
              data-selected={selected}
              style={{
                left: `${(100 * box.xMin) / width}%`,
                top: `${(100 * box.yMin) / height}%`,
                width: `${(100 * (box.xMax - box.xMin)) / width}%`,
                height: `${(100 * (box.yMax - box.yMin)) / height}%`,
                color: selected ? (model ? violet : gold) : 'white',
              }}
              {...(hydrated && {
                type: 'button' as const,
                'aria-label': `Follow the ${subject} in frame ${number}, confidence ${score}`,
                'aria-pressed': selected,
                onClick: () => choose(model),
              })}
            >
              <span>{score}</span>
            </Tag>
          )
        })}
      </div>
    </div>
  )
}

const pitch = 100
const plate = pitch * affected.length
const gutter = 20
const landscape = (plate - gutter) / 2
const printWidth = 91
const printHeight = (printWidth * height) / targetWidth
const rail = 118
const frameX = (i: number) => (i + 0.5) * pitch
const beforeReview = affected.map(
  ({ index }, i) => [frameX(i), corrected[index] - original[index]] as const,
)

const depth = Math.max(...beforeReview.map(([, drop]) => drop))

// The influence of one choice on each output is linear before rounding to pixels.
// An impulse goes through the same truncated, renormalized kernel as the real boxes.
const threads = sources.map((source) =>
  gaussianSmoothing(WALK_FRAMES.map((frame) => (frame === source ? 1 : 0))),
)

const slide = { duration: 0.55, ease: [0.2, 0.8, 0.25, 1] as const }

function ContactSheet({
  reviewed,
  offsets,
}: {
  reviewed: ReadonlySet<number>
  offsets: number[]
}) {
  const id = useId()
  const reduced = useReducedMotion()
  const transition = reduced ? { duration: 0 } : slide
  const drop = affected.map(({ index }) => corrected[index] - offsets[index])
  const description = affected
    .map(
      ({ index }, i) =>
        `Frame ${index + 1}: ${drop[i] ? drop[i] + ' pixels left' : 'aligned'}`,
    )
    .join('. ')
  return (
    <Fig.Figure
      viewBox={[0, 0, plate, rail + depth + printHeight + 68]}
      theme={theme}
      label={description}
    >
      <defs>
        <image
          id={id}
          href={spriteUrl}
          width={width * cols}
          height={height * rows}
          preserveAspectRatio="none"
        />
        <clipPath id={id + '-crop'}>
          <rect width={targetWidth} height={height} stroke="none" />
        </clipPath>
        <pattern
          id={id + '-grid'}
          width="25"
          height="25"
          patternUnits="userSpaceOnUse"
          y={rail}
        >
          <path d="M25 0H0V25" fill="none" stroke="#fff" opacity=".09" />
        </pattern>
      </defs>
      <rect width={plate} height="100%" stroke="none" fill={`url(#${id}-grid)`} />
      {sources.map((frame, side) => {
        const fixed = reviewed.has(frame.index)
        const box = frame.boxes[fixed ? frame.correctedBoxIndex : 0]
        const start =
          side * (landscape + gutter) +
          (getBBoxCenterX(box.xMin, box.xMax) / width) * landscape
        const color = fixed ? violet : gold
        return (
          <g key={frame.index} stroke={color}>
            {affected.map(({ index }, i) => {
              const weight = threads[side][index]
              if (!weight) return null
              const d = `M${start} 0 C${start} 56 ${frameX(i)} 42 ${frameX(i)} ${rail - 8}`
              return (
                <motion.path
                  key={index}
                  animate={{ d }}
                  initial={false}
                  transition={transition}
                  fill="none"
                  strokeWidth={0.75 + weight * 8}
                  opacity={0.22 + weight * 2.3}
                />
              )
            })}
            <motion.g initial={false} animate={{ x: start }} transition={transition}>
              <Fig.Point at={[0, 4]} radius={4} fill={color} stroke={color} />
            </motion.g>
          </g>
        )
      })}
      <Fig.Guide
        from={[0, rail - 8]}
        to={[plate, rail - 8]}
        dashed
        stroke={violet}
        opacity={0.8}
      />
      {reviewed.size === sources.length && (
        <motion.g
          transform={`translate(0 ${rail + printHeight + 50})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduced ? 0 : 0.3, duration: reduced ? 0 : 0.25 }}
        >
          <Fig.Path
            d={`M${beforeReview.map((point) => point.join(' ')).join('L')}`}
            stroke={gold}
            opacity={0.7}
            attrs={{ 'stroke-dasharray': '4 5' }}
          />
          {beforeReview.map((at) => (
            <Fig.Point key={at[0]} at={at} radius={3.5} fill={gold} stroke={gold} />
          ))}
          <g className="review-trace">
            <Fig.Text at={[138, 88]} fill={gold} attrs={{ 'font-size': 18 }}>
              Before review
            </Fig.Text>
          </g>
        </motion.g>
      )}
      {affected.map(({ index }, i) => (
        <Portrait key={index} id={id} index={index} x={frameX(i)} left={offsets[index]} />
      ))}
    </Fig.Figure>
  )
}

function Portrait({
  id,
  index,
  x,
  left,
}: {
  id: string
  index: number
  x: number
  left: number
}) {
  const transition = useReducedMotion() ? { duration: 0 } : slide
  const error = corrected[index] - left
  const focus = index === between
  const color = focus ? violet : theme.ink
  return (
    <g transform={`translate(${x} ${rail})`}>
      <motion.path
        initial={false}
        transition={transition}
        animate={{ d: `M0 -8V${error}` }}
        stroke={color}
        strokeWidth={focus ? 2 : 1}
        opacity=".7"
      />
      <Fig.Point
        at={[0, -8]}
        radius={3.5}
        fill={focus ? violet : '#151516'}
        stroke={color}
      />
      <motion.g initial={false} animate={{ y: error }} transition={transition}>
        <g
          transform={`translate(${-printWidth / 2} 0) scale(${printWidth / targetWidth})`}
          clipPath={`url(#${id}-crop)`}
        >
          <motion.g initial={false} animate={{ x: -left }} transition={transition}>
            <use
              href={`#${id}`}
              x={-(index % cols) * width}
              y={-Math.floor(index / cols) * height}
            />
          </motion.g>
        </g>
        <rect
          x={-printWidth / 2}
          width={printWidth}
          height={printHeight}
          stroke={color}
          strokeWidth={focus ? 2 : 1}
          opacity={focus ? 1 : 0.35}
          fill="none"
        />
        <g className="review-index">
          <Fig.Text
            at={[0, printHeight + 22]}
            fill={color}
            attrs={{ 'font-size': 20, 'font-weight': focus ? 700 : 400 }}
          >
            {String(index + 1)}
          </Fig.Text>
        </g>
        {error > 30 && (
          <g className="review-offset">
            <rect x={-35} y={-29} width={70} height={23} stroke="none" fill="#19191a" />
            <Fig.Text at={[0, -17]} fill={color}>{`−${error} px`}</Fig.Text>
          </g>
        )}
      </motion.g>
    </g>
  )
}

export function ReviewFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const [reviewed, setReviewed] = useState<ReadonlySet<number>>(new Set())
  const offsets = crops(reviewed)
  const error = corrected[between] - offsets[between]
  return (
    <LiveFigure
      figure={figure}
      label="How two detections change nine portraits"
      caption="Thicker lines mean more weight in the Gaussian average. The farther a crop drifts left, the lower its portrait hangs. Ami Paris Fall-Winter 2026."
    >
      <style>{styles}</style>
      <div className="runway-review">
        <div className="review-heading">
          <strong>
            {hydrated
              ? reviewed.size === sources.length
                ? 'Both detections corrected.'
                : 'Pick the model in both frames.'
              : 'YOLO picked the guest in both frames.'}
          </strong>
          {hydrated && (
            <button
              type="button"
              disabled={!reviewed.size}
              onClick={() => setReviewed(new Set())}
            >
              Reset
            </button>
          )}
        </div>
        <div className="review-board">
          <div className="review-inputs" style={{ gap: `${(100 * gutter) / plate}%` }}>
            {sources.map((frame) => (
              <Subject
                frame={frame}
                key={frame.index}
                reviewed={reviewed.has(frame.index)}
                choose={(model) => {
                  const next = new Set(reviewed)
                  if (model) next.add(frame.index)
                  else next.delete(frame.index)
                  setReviewed(next)
                }}
              />
            ))}
          </div>
          <ContactSheet reviewed={reviewed} offsets={offsets} />
        </div>
        <p role="status">
          Frame {between + 1}{' '}
          {error ? (
            <>
              sits <strong>{error} px</strong> too far left.
            </>
          ) : (
            <>
              follows the model again. <strong>All nine crops line up.</strong>
            </>
          )}
        </p>
      </div>
    </LiveFigure>
  )
}
