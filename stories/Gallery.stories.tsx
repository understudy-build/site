import type { CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Gallery } from './drawing/Drawing'
import { HashTable } from './illustrations/HashTable'
import { Queue } from './illustrations/Queue'
import { Camera, Mipmaps, Vogel } from './illustrations/Optics'
import { Payment, Pipeline, PreviewTab } from './diagrams/Examples'
import { Runway } from './charts/Runway'

type Study = {
  weight: number
  guides: number
  highlight: 'Monochrome' | 'Violet'
  grain: boolean
}
export default {
  title: 'Gallery',
  args: { weight: 1, guides: 1, highlight: 'Monochrome', grain: true },
  argTypes: {
    weight: {
      name: 'Line weight',
      control: { type: 'range', min: 0.65, max: 2, step: 0.05 },
    },
    guides: {
      name: 'Construction lines',
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
    },
    highlight: {
      name: 'Active path',
      control: 'radio',
      options: ['Monochrome', 'Violet'],
    },
    grain: { name: 'Paper texture', control: 'boolean' },
  },
} satisfies Meta<Study>
export const TechnicalDrawings: StoryObj<Study> = {
  render: ({ weight, guides, highlight, grain }) => (
    <div
      style={
        {
          '--weight': weight,
          '--construction': guides,
          '--trace': highlight === 'Violet' ? 'var(--accent)' : 'var(--pen)',
          '--texture': grain ? 1 : 0,
        } as CSSProperties
      }
    >
      <Gallery>
        <Queue />
        <HashTable />
        <Payment />
        <Mipmaps />
        <Vogel />
        <Runway />
        <Camera />
        <Pipeline />
        <PreviewTab />
      </Gallery>
    </div>
  ),
  args: { grain: true },
}
