import { useState } from 'react'
import { LiveFigure } from '~/components/LiveFigure'
import { useHydrated } from '~/hooks/useHydrated'
import { PipelinePlates, type Job } from './PipelinePlates'
import styles from './Pipeline.css?inline'

const jobs: { name: Job; description: string }[] = [
  {
    name: 'New look',
    description:
      'Extract JPEGs from the cut. Review the boxes after YOLO detection and gap filling, then crop along the smoothed path.',
  },
  {
    name: 'Box fix',
    description:
      'Reuse the landscape JPEGs. The edited box changes the camera path, so crop the frames again and rebuild the MP4.',
  },
  {
    name: 'Re-export',
    description:
      'Start with the saved portrait JPEGs. Encode them and merge the trimmed audio, skipping detection and cropping.',
  },
]

export function RunwayPipelineFigure({ figure }: { figure?: string }) {
  const hydrated = useHydrated()
  const [job, setJob] = useState(jobs[0])
  return (
    <LiveFigure
      figure={figure}
      label="The runway video pipeline"
      caption="Frame 32 from Ami Paris Fall-Winter 2026. The dashed line follows the original audio, which rejoins the picture at export."
    >
      <style>{styles}</style>
      <div className="runway-printer">
        {hydrated && (
          <div className="pipeline-tools">
            <strong>What runs again?</strong>
            <div role="group" aria-label="Pipeline job">
              {jobs.map((option) => (
                <button
                  key={option.name}
                  type="button"
                  onClick={() => setJob(option)}
                  aria-pressed={job === option}
                >
                  {option.name}
                </button>
              ))}
            </div>
          </div>
        )}
        <PipelinePlates narrow={false} job={job.name} />
        <PipelinePlates narrow job={job.name} />
        <p aria-live="polite">{job.description}</p>
      </div>
    </LiveFigure>
  )
}
