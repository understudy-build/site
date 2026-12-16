import { useState } from 'react'
import {
  Detail,
  Dimension,
  Drawing,
  Guide,
  Plate,
  Point,
  type XY,
} from '../drawing/Drawing'

const cell = (i: number): XY => [239 + (i % 8) * 23, 67 + Math.floor(i / 8) * 23]
const pairs = [
  ['art', 'rat'],
  ['dog', 'god'],
]

export function HashTable() {
  const [pair, select] = useState(pairs[0])
  const [first, second] = pair
  let sum = 0
  for (let i = 0; i < first.length; i++) sum += first.charCodeAt(i)
  const index = (3 * sum) % 64
  const caption = `“${first}” and “${second}” have the same character sum. Lookup checks each key in bucket ${index}.`
  return (
    <Plate
      title="Hash collisions"
      caption={caption}
      controls={pairs.map((keys) => (
        <button key={keys[0]} aria-pressed={pair === keys} onClick={() => select(keys)}>
          {keys.join(' / ')}
        </button>
      ))}
    >
      <Drawing description={caption}>
        <Guide from={[0, 147]} to={[720, 147]} dashed />
        <Guide from={[319, 0]} to={[319, 300]} dashed />
        <rect x={203} y={31} width={233} height={233} rx={32} />
        <rect x={221} y={49} width={197} height={197} rx={14} className="fine" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <Guide from={[239 + i * 23, 45]} to={[239 + i * 23, 250]} />
            <Guide from={[216, 67 + i * 23]} to={[423, 67 + i * 23]} />
          </g>
        ))}
        {Array.from({ length: 64 }, (_, i) => (
          <Point key={i} at={cell(i)} r={6.8} open={i !== index} />
        ))}
        <Dimension from={[203, 31]} to={[436, 31]} offset={-15} label="8 columns" />
        <Dimension from={[203, 264]} to={[203, 31]} offset={-26} label="8 rows" />
        <text x={27} y={83} className="tiny" textAnchor="start">
          INPUT
        </text>
        {[first, second].map((s, i) => (
          <text key={s} x={27} y={115 + i * 30} textAnchor="start" className="read">
            {s}
          </text>
        ))}
        <Guide from={[27, 161]} to={[135, 161]} />
        {[`${sum} × 3`, 'mod 64', '= ' + index].map((s, i) => (
          <text key={s} textAnchor="start" x={27} y={183 + i * 23}>
            {s}
          </text>
        ))}
        <Detail at={cell(index)} center={[592, 148]} radius={80}>
          <text y={-109}>BUCKET {index}</text>
          <Guide from={[-69, 0]} to={[69, 0]} />
          <text y={-22}>[0] {first}</text>
          <text y={32}>[1] {second}</text>
          <text y={117}>2 entries</text>
        </Detail>
        <text x={319} y={290} className="tiny">
          00 – 63 / ROW ORDER
        </text>
      </Drawing>
    </Plate>
  )
}
