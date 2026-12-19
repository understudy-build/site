import { useMemo } from 'react'
import { duration, fps, sample, type Shot } from './camera'

function tracks(shot: Shot) {
  const count = duration[shot] * fps
  const frames = Array.from({ length: count }, (_, i) => sample(shot, i))
  return (['distance', 'azimuth'] as const).map((key) => {
    const values = frames.map((frame) => frame[key])
    const min = Math.min(...values)
    const span = Math.max(...values) - min
    return values
      .map(
        (value, i) =>
          `${(i / (count - 1)) * 1000},${(1 - (value - min) / span) * 21 + 4}`,
      )
      .join(' ')
  })
}

export function Timeline({
  shot,
  frame,
  seek,
}: {
  shot: Shot
  frame: number
  seek: (n: number) => void
}) {
  const curves = useMemo(() => tracks(shot), [shot])
  const last = duration[shot] * fps - 1
  const fraction = frame / last
  return (
    <div className="stage-timeline">
      <div className="track-names">
        <span>Distance</span>
        <span>Azimuth</span>
      </div>
      <div className="stage-tracks">
        <svg
          viewBox="0 0 1000 64"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          {curves.map((points, i) => (
            <g key={i} transform={`translate(0 ${i * 34})`}>
              <path d="M0 26H1000" stroke="#363534" vectorEffect="non-scaling-stroke" />
              <polyline
                stroke={i === 0 ? '#f8f3e7' : '#f5d399'}
                strokeWidth={1.4}
                vectorEffect="non-scaling-stroke"
                points={points}
              />
            </g>
          ))}
        </svg>
        <div className="stage-ruler">
          {Array.from({ length: duration[shot] + 1 }, (_, i) => (
            <span key={i} style={{ left: `${(100 * i) / duration[shot]}%` }}>
              {i}s
            </span>
          ))}
        </div>
        <span className="stage-head" style={{ left: `${fraction * 100}%` }} />
        <input
          type="range"
          min={0}
          max={last}
          value={frame}
          onChange={(event) => seek(event.currentTarget.valueAsNumber)}
          aria-label="Shot timeline"
          aria-valuetext={`Frame ${frame + 1} of ${last + 1}, ${(frame / fps).toFixed(2)} seconds`}
        />
      </div>
    </div>
  )
}
