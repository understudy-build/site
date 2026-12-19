import { radians, tangent, type Pose } from './camera'

// CSS perspective is the distance from the lens to the film, in viewport units.
// Project the same page as the drafting view, with the target at the image centre.
export function Viewfinder({ pose }: { pose: Pose }) {
  const focal = (100 * 9) / 16 / (2 * tangent)
  const width = (14.4 * focal) / pose.distance
  const [x, , z] = pose.target
  // For a flat page and zero roll the signed CoC is linear in film height.
  // Approximate the disc with two masked Gaussian bands, in film-width units.
  const radius = (((0.04 * 100 * 9) / 16) * tangent) / Math.tan(pose.elevation * radians)
  return (
    <span className="film" style={{ perspective: `${focal}cqw` }}>
      <span
        className="film-page"
        style={{
          width: `${width}cqw`,
          transform: `translate(-50%,-50%) rotateX(${90 - pose.elevation}deg) rotateZ(${pose.azimuth}deg) translate(${(-x / 14.4) * 100}%,${(-z / 9) * 100}%)`,
        }}
      >
        <span
          className="film-light"
          style={{ clipPath: `inset(0 0 0 ${100 * (1 - pose.wipe)}%)` }}
        />
        {pose.wipe > 0 && pose.wipe < 1 && (
          <span className="film-caret" style={{ left: `${100 * (1 - pose.wipe)}%` }} />
        )}
      </span>
      <span
        className="film-blur"
        style={{ backdropFilter: `blur(${(radius * 0.3).toFixed(4)}cqw)` }}
      />
      <span
        className="film-blur"
        style={{ backdropFilter: `blur(${(radius * 0.54).toFixed(4)}cqw)` }}
      />
    </span>
  )
}
