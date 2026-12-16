import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  AreaChart,
  BarChart,
  LineChart,
  PieChart,
  RadarChart,
  RadialChart,
} from '../../src/components/charts'
import { Runway } from './Runway'
import './charts.css'

type Options = { filterable: boolean; palette: 'Series' | 'Graphite' }
export default {
  title: 'Charts/Blog',
  args: { filterable: true, palette: 'Series' },
  argTypes: {
    filterable: { control: 'boolean' },
    palette: { control: 'radio', options: ['Series', 'Graphite'] },
  },
  decorators: [
    (Story, context) => (
      <div className="chart-study" data-palette={context.args.palette}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<Options>
type Story = StoryObj<Options>

export const MergeTime: Story = {
  render: () => (
    <LineChart<'week', 'median'>
      title="Median time to merge a PR, relative to July 6"
      unit="%"
      figure="01"
      index="week"
      series={{ median: 'Time' }}
      data={['Jul 6', 'Jul 20', 'Aug 3', 'Aug 17', 'Aug 31', 'Sep 14', 'Sep 28'].map(
        (week, i) => ({ week, median: [100, 98, 82, 95, 43, 67, 48][i] }),
      )}
    />
  ),
  parameters: { controls: { disable: true } },
}

export const RenderTime: Story = {
  render: ({ filterable }) => (
    <BarChart<'format', 'chrome' | 'x264' | 'vt'>
      figure="01"
      title="Render and master encode time for the same 45.2 s film"
      unit="s"
      index="format"
      filterable={filterable}
      series={{ chrome: 'Chrome + three.js', x264: 'x264 slow', vt: 'VideoToolbox' }}
      data={[
        { format: '1080p', chrome: 56, x264: 18, vt: 5.3 },
        { format: '4K', chrome: 165, x264: 76, vt: 18.3 },
      ]}
    />
  ),
}

export const Readers: Story = {
  render: ({ filterable }) => (
    <AreaChart<'week', 'search' | 'direct' | 'social'>
      figure="01"
      title="Weekly readers by source · sample data"
      stacked
      index="week"
      filterable={filterable}
      series={{ search: 'Search', direct: 'Direct', social: 'Social' }}
      data={[
        [820, 310, 120],
        [860, 290, 480],
        [910, 340, 260],
        [980, 360, 190],
        [1040, 390, 150],
        [1120, 420, 610],
        [1180, 450, 300],
      ].map(([search, direct, social], i) => ({
        week: 'W' + (i + 1),
        search,
        direct,
        social,
      }))}
    />
  ),
}

export const Sources: Story = {
  render: ({ filterable }) => (
    <PieChart
      title="Reader origins · sample data"
      figure="01"
      unit="%"
      filterable={filterable}
      data={{ Search: 48, Direct: 27, Social: 15, Newsletter: 10 }}
    />
  ),
}
export const Progress: Story = {
  render: ({ filterable }) => (
    <RadialChart
      title="Migration progress · sample data"
      figure="01"
      unit="%"
      max={100}
      filterable={filterable}
      data={{ Components: 84, Routes: 61, Tests: 43 }}
    />
  ),
}
export const Tradeoffs: Story = {
  render: ({ filterable }) => (
    <RadarChart<'trait', 'store' | 'atoms'>
      title="State library comparison · sample ratings"
      index="trait"
      figure="01"
      filterable={filterable}
      series={{ store: 'Store', atoms: 'Atoms' }}
      data={[
        { trait: 'Learning', store: 3, atoms: 4 },
        { trait: 'Devtools', store: 5, atoms: 3 },
        { trait: 'Bundle', store: 2, atoms: 5 },
        { trait: 'Setup', store: 3, atoms: 4 },
        { trait: 'Server', store: 4, atoms: 2 },
      ]}
    />
  ),
}
export const CameraPath: StoryObj<{ sigma: number }> = {
  render: (args) => <Runway {...args} />,
  args: { sigma: 1.5 },
  argTypes: { sigma: { control: { type: 'range', min: 0.1, max: 4, step: 0.1 } } },
  parameters: { controls: { include: ['sigma'] } },
}
