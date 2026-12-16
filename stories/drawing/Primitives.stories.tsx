import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  Plate,
  Drawing,
  Point,
  Path,
  Scale,
  Leader,
  Guide,
  Dimension,
  Detail,
} from './Drawing'

function Draft({ diameter, steps }: { diameter: number; steps: number }) {
  const r = diameter / 2
  return (
    <Plate
      title="Drawing primitives"
      caption="Change the diameter and graduations in Controls. The leaders and measurements follow the geometry."
    >
      <Drawing
        description={`A circular plate with diameter ${diameter} and ${steps} graduations`}
        height={350}
      >
        <Guide from={[0, 158]} to={[720, 158]} dashed />
        <Guide from={[360, 0]} to={[360, 345]} dashed />
        <circle cx={360} cy={158} r={r} />
        <circle className="fine" cx={360} cy={158} r={r - 30} />
        <Scale
          kind="radial"
          center={[360, 158]}
          steps={steps}
          major={10}
          radius={r - 22}
        />
        <Point at={[360, 158]} />
        <Leader at={[360, 158]} to={[40, 92]} label="Center" />
        <Dimension
          from={[360 - r, 158]}
          to={[360 + r, 158]}
          offset={139}
          label={`Ø ${diameter}`}
        />
        <Detail at={[360 + r - 12, 158]} center={[606, 140]} radius={72}>
          <Scale kind="linear" from={[-50, 0]} steps={20} major={5} length={100} />
          <Path d="M-50 0H50" />
          <text y={-21}>Ticks</text>
        </Detail>
      </Drawing>
    </Plate>
  )
}
export default {
  title: 'System/Primitives',
  component: Draft,
  args: { diameter: 220, steps: 120 },
  argTypes: {
    diameter: { control: { type: 'range', min: 120, max: 248 } },
    steps: { control: { type: 'range', min: 30, max: 200, step: 10 } },
  },
} satisfies Meta<typeof Draft>
export const Measurements: StoryObj<typeof Draft> = {}
