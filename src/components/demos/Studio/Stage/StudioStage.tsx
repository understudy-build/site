import { animate, motion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useHydrated } from '~/hooks/useHydrated'
import {
  camera,
  clamp,
  duration,
  fps,
  observer,
  sample,
  type Angle,
  type Point,
  type Pose,
  type Shot,
  type XY,
} from './camera'
import { Drawing } from './Drawing'
import { Timeline } from './Timeline'
import { Viewfinder } from './Viewfinder'
import stageStyles from './stage.css?inline'

const opening = { azimuth: 34, elevation: 29 }
type Handle = 'camera' | 'focus' | 'orbit'
type Drag = { pointer: number; handle: Handle; start: XY; pose: Pose; angle: Angle }

function coordinates(event: PointerEvent<HTMLDivElement>): XY {
  const box = event.currentTarget.getBoundingClientRect()
  return [
    ((event.clientX - box.left) * 840) / box.width,
    ((event.clientY - box.top) * 500) / box.height,
  ]
}
function focus([x, , z]: Point): Point {
  return [clamp(x, [-6.8, 6.8]), 0, clamp(z, [-4.2, 4.2])]
}
function turn(angle: Angle, delta: XY) {
  return {
    azimuth: angle.azimuth + delta[0],
    elevation: clamp(angle.elevation + delta[1], [16, 57]),
  }
}

export function StudioStage() {
  const [shot, setShot] = useState<Shot>('Sweep')
  const [frame, setFrame] = useState(0)
  const [playingFrom, setPlayingFrom] = useState<number | null>(null)
  const [angle, setAngle] = useState(opening)
  const [manual, setManual] = useState<Pose | null>(null)
  const [monitor, setMonitor] = useState(false)
  const drag = useRef<Drag | null>(null)
  const hydrated = useHydrated()
  const last = duration[shot] * fps - 1
  const pose = manual ?? sample(shot, frame)
  const rig = camera(pose)
  const view = observer(angle, rig.eye)
  const playing = playingFrom !== null

  useEffect(() => {
    if (playingFrom === null) return
    const controls = animate(playingFrom, last, {
      duration: (last - playingFrom) / fps,
      ease: 'linear',
      onUpdate: (value) => setFrame(Math.round(value)),
      onComplete: () => setPlayingFrom(null),
    })
    return () => controls.stop()
  }, [playingFrom, last])

  function seek(next: number) {
    setPlayingFrom(null)
    setManual(null)
    setFrame(next)
  }
  function toggle() {
    if (playing) {
      setPlayingFrom(null)
      return
    }
    const start = frame === last ? 0 : frame
    setFrame(start)
    setManual(null)
    setPlayingFrom(start)
  }
  function reset() {
    seek(0)
    setAngle(opening)
    setMonitor(false)
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    const handle = (event.target as Element)
      .closest('[data-handle]')
      ?.getAttribute('data-handle')
    const part = handle === 'camera' || handle === 'focus' ? handle : 'orbit'
    if (part !== 'orbit') setPlayingFrom(null)
    drag.current = {
      handle: part,
      start: coordinates(event),
      pointer: event.pointerId,
      pose,
      angle,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const from = drag.current
    if (!from || from.pointer !== event.pointerId) return
    const [x, y] = coordinates(event)
    const dx = x - from.start[0],
      dy = y - from.start[1]
    switch (from.handle) {
      case 'orbit':
        setAngle(turn(from.angle, [-dx * 0.36, dy * 0.22]))
        break
      case 'camera':
        setManual({
          ...from.pose,
          azimuth: from.pose.azimuth + dx * 0.32,
          elevation: clamp(from.pose.elevation - dy * 0.2, [45, 78]),
        })
        break
      case 'focus': {
        const original = observer(from.angle, camera(from.pose).eye)
        const [u, v] = original.project(from.pose.target)
        setManual({ ...from.pose, target: focus(original.floor([u + dx, v + dy])) })
        break
      }
    }
  }

  function nudge(event: KeyboardEvent, part: Handle) {
    const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft')
    const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp')
    if (!dx && !dy) return
    event.preventDefault()
    if (part === 'orbit') {
      setAngle(turn(angle, [-5 * dx, -5 * dy]))
      return
    }
    setPlayingFrom(null)
    if (part === 'camera') {
      setManual({
        ...pose,
        azimuth: pose.azimuth + 5 * dx,
        elevation: clamp(pose.elevation - 5 * dy, [45, 78]),
      })
    } else {
      const [x, , z] = pose.target
      setManual({ ...pose, target: focus([x + dx * 0.4, 0, z + dy * 0.4]) })
    }
  }

  return (
    <motion.figure
      className="not-prose camera-stage"
      id="camera-stage"
      onViewportLeave={() => setPlayingFrom(null)}
      aria-label="The virtual film stage"
    >
      {/* The MDX collection route drops extracted CSS from nested React islands. */}
      <style>{stageStyles}</style>
      <div className="stage-tools">
        <strong>
          Stage <span>/ 30 fps</span>
        </strong>
        {hydrated && (
          <div role="group" aria-label="Camera move">
            {(['Sweep', 'Spring'] as const).map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={name === shot}
                onClick={() => {
                  setShot(name)
                  seek(0)
                }}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        {hydrated && (
          <button type="button" onClick={reset}>
            Reset
          </button>
        )}
      </div>
      <div className="stage-field" data-monitor={monitor} data-left={view.monitorLeft}>
        <div
          className="stage-scene"
          onPointerDown={begin}
          onPointerMove={move}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          aria-hidden={monitor}
        >
          <Drawing rig={rig} pose={pose} view={view} shot={manual ? null : shot} />
          {hydrated && !monitor && (
            <>
              <button
                type="button"
                className="orbit-pad"
                aria-label="Orbit the stage with the arrow keys"
                onClick={() => setAngle(opening)}
                onKeyDown={(event) => nudge(event, 'orbit')}
              />
              {(['camera', 'focus'] as const).map((part) => {
                const [x, y] = view.project(part === 'camera' ? rig.eye : pose.target)
                return (
                  <button
                    type="button"
                    key={part}
                    data-handle={part}
                    style={{ left: `${(x / 840) * 100}%`, top: `${(y / 500) * 100}%` }}
                    onClick={(event) => {
                      if (event.detail !== 0) return
                      const original = sample(shot, frame)
                      setPlayingFrom(null)
                      setManual(
                        part === 'focus'
                          ? { ...pose, target: original.target }
                          : {
                              ...pose,
                              azimuth: original.azimuth,
                              elevation: original.elevation,
                            },
                      )
                    }}
                    aria-label={
                      part === 'camera'
                        ? 'Move film camera with the arrow keys'
                        : 'Move focus with the arrow keys'
                    }
                    onKeyDown={(event) => nudge(event, part)}
                  />
                )
              })}
            </>
          )}
        </div>
        <button
          type="button"
          className="stage-monitor"
          disabled={!hydrated}
          aria-label={monitor ? 'Return to stage' : 'See through the film camera'}
          onClick={() => setMonitor(!monitor)}
        >
          <Viewfinder pose={pose} />
          <span className="monitor-label">
            {!hydrated ? 'Film view' : monitor ? '↙ Back to stage' : 'Film view ↗'}
          </span>
        </button>
        <span className="stage-frame">
          {manual ? 'Manual · ' : ''}Frame {String(frame + 1).padStart(3, '0')}
        </span>
      </div>
      <div className="stage-readout">
        <span>
          Distance <b>{pose.distance.toFixed(2)}</b>
        </span>
        <span>
          Azimuth <b>{pose.azimuth.toFixed(1)}°</b>
        </span>
        <span>
          Elevation <b>{pose.elevation.toFixed(1)}°</b>
        </span>
        <span>
          Focus{' '}
          <b>
            {pose.target[0].toFixed(1)}, {pose.target[2].toFixed(1)}
          </b>
        </span>
      </div>
      {hydrated && (
        <>
          <div className="stage-transport">
            <button
              type="button"
              className="stage-play"
              onClick={toggle}
              aria-label={
                playing ? 'Pause shot' : frame === last ? 'Replay shot' : 'Play shot'
              }
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d={playing ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M4 2L18 10L4 18Z'} />
              </svg>
            </button>
            <Timeline shot={shot} frame={frame} seek={seek} />
          </div>
          <p className="stage-tip">
            {monitor
              ? 'Scrub the timeline to inspect the shot.'
              : manual
                ? 'Play or scrub to return to the recorded camera move.'
                : 'Drag to orbit. Move the purple camera or the white focus point.'}
          </p>
        </>
      )}
      <figcaption>
        {shot === 'Sweep'
          ? 'The camera moves across a flat screenshot as the page switches themes.'
          : 'The four-second spring move from the motion stream below.'}{' '}
        The purple outline shows what lands in the frame.
        {!manual && !monitor && ' Each dot marks one second of camera travel.'}
      </figcaption>
    </motion.figure>
  )
}
