import { useState } from 'react'
import {
  gaussianSmoothing,
  getBBoxCenterX,
  getBoundedBBoxCenterX,
} from '../../src/components/demos/RunwayCamera/camera'
import {
  WALK_DEMO_META,
  WALK_FRAMES,
} from '../../src/components/demos/RunwayCamera/runwayData'
import { Drawing, Guide, Leader, Path, Plate, Point, Scale } from '../drawing/Drawing'

const x = (i: number) => 72 + (i - 40) * 40
const y = (value: number) => 207 - (value - 100) * 0.51
function trace(values: number[]) {
  return (
    'M' +
    values
      .slice(40)
      .map((v, i) => [x(40 + i), y(v)])
      .join('L')
  )
}

export function Runway({ sigma = 1.5 }: { sigma?: number }) {
  const [reviewed, setReviewed] = useState(false)
  const [frame, setFrame] = useState(52)
  const { width, targetWidth, wrongPickFrames } = WALK_DEMO_META
  const centers = WALK_FRAMES.map((f) => {
    const box = f.boxes[reviewed ? f.correctedBoxIndex : 0]
    return getBoundedBBoxCenterX(getBBoxCenterX(box.xMin, box.xMax), {
      targetImgWidth: targetWidth,
      originalImgWidth: width,
    })
  })
  const path = gaussianSmoothing(centers, 11, sigma)
  const index = frame - 1
  const caption = `Frame ${frame} · Subject ${centers[index]} px · Camera ${path[index].toFixed(1)} px. ${reviewed ? 'Review corrected the subject at frames 52 and 54.' : 'The detector chose a spectator at frames 52 and 54.'}`
  return (
    <Plate
      title="Tracking a runway walk"
      caption={caption}
      controls={
        <>
          <button aria-pressed={!reviewed} onClick={() => setReviewed(false)}>
            Detector
          </button>
          <button aria-pressed={reviewed} onClick={() => setReviewed(true)}>
            Reviewed
          </button>
          <label>
            Frame
            <input
              type="range"
              min={41}
              max={56}
              value={frame}
              onChange={(e) => setFrame(e.target.valueAsNumber)}
            />
          </label>
        </>
      }
    >
      <Drawing height={274} description={caption}>
        <text className="tiny" x={72} y={18} textAnchor="start">
          CENTER X / PX
        </text>
        <Path d="M216 17H246" role="hidden" />
        <Point at={[231, 17]} open />
        <text x={255} y={21} textAnchor="start">
          Selected person
        </text>
        <path d="M495 17H525" strokeWidth={2} />
        <text x={534} y={21} textAnchor="start">
          Camera
        </text>
        {[100, 200, 300, 400].map((v) => (
          <g key={v}>
            <text x={59} y={y(v) + 5} textAnchor="end">
              {v}
            </text>
            <Guide from={[72, y(v)]} to={[688, y(v)]} dashed />
          </g>
        ))}
        <Scale kind="linear" from={[72, 216]} length={600} steps={60} major={4} />
        {centers.slice(40).map((_, i) => (
          <g key={i}>
            <Guide
              from={[x(i + 40), 30]}
              to={[x(i + 40), 215]}
              dashed={wrongPickFrames.includes(i + 40)}
            />
            <text className="tiny" x={x(i + 40)} y={249}>
              {i + 41}
            </text>
          </g>
        ))}
        <Path d={trace(centers)} role="hidden" />
        <Path key={String(reviewed)} d={trace(path)} role="trace" />
        {centers.slice(40).map((v, i) => (
          <Point key={i} at={[x(i + 40), y(v)]} r={3.3} open />
        ))}
        {wrongPickFrames.map((i) => (
          <circle key={i} cx={x(i)} cy={y(centers[i])} r={7.5} />
        ))}
        <path
          className="fine dashed"
          d={`M${x(index)} 32V215M72 ${y(path[index])}H688`}
        />
        <Leader
          at={[x(index), y(path[index])]}
          to={[index < 47 ? 452 : 236, 153]}
          label={`Frame ${frame} · ${path[index].toFixed(1)} px`}
        />
        <Point at={[x(index), y(path[index])]} r={4} />
      </Drawing>
    </Plate>
  )
}
