import { useId, useState } from 'react'
import {
  Drawing,
  Guide,
  Leader,
  Path,
  Plate,
  Point,
  Scale,
  polar,
  turn,
} from '../drawing/Drawing'

const slots = 8
const pad = (n: number) => String(n).padStart(2, '0')
function position(slot: number, radius: number) {
  return polar([360, 136], { angle: turn * (slot / slots - 0.25), radius, aspect: 0.515 })
}

function Sector({ slot, used }: { slot: number; used: boolean }) {
  const a = slot - 0.45,
    b = slot + 0.45
  const [x, y] = position(slot, 126)
  return (
    <g>
      <path
        d={`M${position(a, 161).join(' ')}A161 82.915 0 0 1 ${position(b, 161).join(' ')}L${position(b, 89).join(' ')}A89 45.835 0 0 0 ${position(a, 89).join(' ')}Z`}
        fill="var(--pen)"
        className={used ? 'occupied' : 'vacant'}
      />
      <text x={x} y={y + 5} className={used ? '' : 'tiny'}>
        {pad(slot)}
      </text>
      {used && <Point at={position(slot, 149)} r={2.4} />}
    </g>
  )
}

function Pointer({ slot, operation }: { slot: number; operation: 'READ' | 'WRITE' }) {
  const at = position(slot, 165)
  const left = slot % 4 === 0 ? operation === 'READ' : slot > 4
  const x = left ? 30 : 690,
    y = 26 + 54 * Math.min(slot, slots - slot)
  return (
    <g>
      <Leader at={at} to={[x, y]} label={operation} />
      <text x={x} y={y + 26} className="read" textAnchor={left ? 'start' : 'end'}>
        {pad(slot)}
      </text>
      <path
        className="dot"
        d={`M${at.join(' ')}L${position(slot - 0.06, 177).join(' ')}L${position(slot + 0.06, 177).join(' ')}Z`}
      />
    </g>
  )
}

function Rim({ occupied }: { occupied: (slot: number) => boolean }) {
  const id = useId().replace(/\W/g, '')
  return (
    <>
      <defs>
        <filter id={'soft' + id}>
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>
      {[349, 359, 513, 521, 644, 648, 700, 704, 708, 712, 836].map((r) => (
        <ellipse
          key={r}
          cx={360}
          cy={-148}
          rx={r}
          ry={r * 0.49}
          className="fine"
          filter={r > 700 ? 'url(#soft' + id + ')' : undefined}
        />
      ))}
      <g transform="translate(360 -148) scale(1 .49)">
        {Array.from({ length: 111 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${(i - 55) * 0.75})`}
            d={`M0 540V${i % 30 === 25 ? 629 : i % 5 === 0 ? 592 : 562}`}
            className={i % 5 === 0 ? '' : 'fine'}
          />
        ))}
      </g>
      <path d="M360 28V169M360 168L350 185H370Z" fill="var(--pen)" />
      {[0, 7].map((slot) => (
        <g
          key={slot}
          transform={
            slot ? 'translate(526 48) rotate(-11)' : 'translate(194 48) rotate(11)'
          }
        >
          <text className="read">{pad(slot)}</text>
          <text className="tiny" y={26}>
            {occupied(slot) ? 'USED' : 'FREE'}
          </text>
        </g>
      ))}
      <Path d="M470 213Q360 228 250 213" arrow />
      <text x={360} y={250}>
        (07 + 1) mod 8 = 00
      </text>
    </>
  )
}

function describe(front: number, count: number) {
  const next = (front + count) % slots
  return count === slots
    ? `Full. Dequeue the oldest item to free slot ${pad(front)}.`
    : count === 0
      ? `Empty. The next item goes into slot ${pad(next)}.`
      : `Read the oldest item at ${pad(front)}. Write the next at ${pad(next)}. Both pointers wrap from 07 to 00.`
}

export function Queue() {
  const [front, setFront] = useState(5)
  const [count, setCount] = useState(5)
  const [detail, setDetail] = useState(false)
  const next = (front + count) % slots
  const occupied = (i: number) => (i - front + slots) % slots < count
  const caption = describe(front, count)
  return (
    <Plate
      title="Circular queue"
      caption={caption}
      controls={
        <>
          <button aria-pressed={detail} onClick={() => setDetail(!detail)}>
            Detail
          </button>
          <button
            disabled={!count}
            onClick={() => {
              setFront((front + 1) % slots)
              setCount(count - 1)
            }}
          >
            − Dequeue
          </button>
          <button disabled={count === slots} onClick={() => setCount(count + 1)}>
            + Enqueue
          </button>
          <button
            aria-label="Reset queue"
            onClick={() => {
              setFront(5)
              setCount(5)
              setDetail(false)
            }}
          >
            ↺
          </button>
        </>
      }
    >
      <Drawing height={282} description={`${count} occupied slots. ${caption}`}>
        {detail ? (
          <Rim occupied={occupied} />
        ) : (
          <>
            <Guide from={[0, 136]} to={[720, 136]} dashed />
            <Guide from={[360, 0]} to={[360, 282]} dashed />
            {[75, 83, 172, 210, 215, 303, 383].map((r) => (
              <ellipse
                key={r}
                cx={360}
                cy={136}
                rx={r}
                ry={r * 0.515}
                className={r > 215 ? 'guide dashed' : 'fine'}
              />
            ))}
            {[141, 146].map((y) => (
              <ellipse key={y} cx={360} cy={y} rx={215} ry={111} className="fine" />
            ))}
            <Scale
              kind="radial"
              center={[360, 136]}
              radius={179}
              aspect={0.515}
              steps={160}
              major={10}
            />
            {Array.from({ length: slots }, (_, i) => (
              <g key={i}>
                <Guide from={position(i - 0.5, 68)} to={position(i - 0.5, 275)} dashed />
                <Sector slot={i} used={occupied(i)} />
              </g>
            ))}
            <text className="read halo" x={360} y={136}>
              {count} / 8
            </text>
            <text className="tiny halo" x={360} y={157}>
              USED
            </text>
            {count > 0 && <Pointer slot={front} operation="READ" />}
            {count < slots && <Pointer slot={next} operation="WRITE" />}
            <Path d="M272 24Q360 4 448 24" arrow />
          </>
        )}
      </Drawing>
    </Plate>
  )
}
