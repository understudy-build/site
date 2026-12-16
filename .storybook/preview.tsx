import type { Preview } from '@storybook/react-vite'
import '@fontsource-variable/jetbrains-mono/index.css'
import '../stories/drawing/drawing.css'

export default {
  globalTypes: {
    material: {
      description: 'Drawing material',
      toolbar: {
        title: 'Material',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'paper', title: 'Paper' },
          { value: 'ink', title: 'Ink' },
        ],
      },
    },
  },
  initialGlobals: { material: 'paper' },
  parameters: {
    layout: 'fullscreen',
    options: {
      storySort: {
        order: ['Gallery', 'System', 'Diagrams', 'Illustrations', 'Charts', 'Mermaid'],
      },
    },
    backgrounds: { disable: true },
  },
  decorators: [
    (Story, { globals }) => (
      <main className="studio" data-material={globals.material}>
        <div className="sheet">
          <Story />
        </div>
      </main>
    ),
  ],
} satisfies Preview
