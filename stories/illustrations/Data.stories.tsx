import type { Meta, StoryObj } from '@storybook/react-vite'
import { Queue } from './Queue'
import { HashTable } from './HashTable'

export default { title: 'Illustrations/Data structures' } satisfies Meta
export const CircularQueue: StoryObj = { render: () => <Queue /> }
export const HashCollisions: StoryObj = { render: () => <HashTable /> }
