import type { Meta, StoryObj } from '@storybook/react-vite'
import { Payment, Pipeline, PreviewTab } from './Examples'
import { PipelineDiagram, StateDiagram } from './Diagrams'

export default { title: 'Diagrams/Families' } satisfies Meta
export const StateMachine: StoryObj = { render: () => <Payment /> }
export const GpuPipeline: StoryObj = { render: () => <Pipeline /> }
export const Sequence: StoryObj = { render: () => <PreviewTab /> }
export const Runway: StoryObj = {
  render: () => (
    <PipelineDiagram
      title="Portrait crops"
      stages={[
        { name: 'Detect', detail: 'Find people in each landscape frame.' },
        { name: 'Review', detail: 'Correct missed detections and wrong subjects.' },
        { name: 'Smooth', detail: 'Apply the Gaussian kernel to the selected centers.' },
        { name: 'Crop', detail: 'Cut a 9∶16 frame along the smoothed path.' },
        { name: 'Encode', detail: 'Rebuild the clip with its original audio.' },
      ]}
    />
  ),
}

export const Request: StoryObj<{ initial: string; pending: string; retry: string }> = {
  args: { initial: 'idle', pending: 'loading', retry: 'retrying' },
  argTypes: {
    initial: { control: 'text' },
    pending: { control: 'text' },
    retry: { control: 'text' },
  },
  render: ({ initial, pending, retry }) => (
    <StateDiagram
      title="Retry a request"
      initial={initial}
      steps={[
        { event: 'start', state: pending, exits: ['done', 'cancel'] },
        { event: 'failure', state: retry, exits: ['done', 'cancel', 'fail'] },
      ]}
    />
  ),
}
