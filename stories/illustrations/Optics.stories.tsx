import type { Meta, StoryObj } from '@storybook/react-vite'
import { Camera, Mipmaps, Vogel } from './Optics'
export default { title: 'Illustrations/GPU studio' } satisfies Meta
export const FocalPlane: StoryObj = { render: () => <Camera /> }
export const MipPyramid: StoryObj = { render: () => <Mipmaps /> }
export const VogelSpiral: StoryObj = { render: () => <Vogel /> }
