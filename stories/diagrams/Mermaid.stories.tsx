import { useEffect, useId, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { MermaidConfig } from 'mermaid'
import { Plate } from '../drawing/Drawing'
import './mermaid.css'

// Only render checked-in fences. The Storybook control selects a title, never markup.
const posts = import.meta.glob<string>('../../src/content/blog/**/*.mdx', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const examples = Object.values(posts).flatMap((post) =>
  Array.from(post.matchAll(/^```mermaid\s*\n([\s\S]*?)^```/gm), (match) => {
    const code = match[1]
    const title = code.match(/accTitle:\s*(.+)/)?.[1]
    if (!title) throw new Error('A Mermaid diagram is missing accTitle')
    return { title, code, description: code.match(/accDescr:\s*(.+)/)?.[1] }
  }),
)

function theme(ink: boolean): MermaidConfig {
  const paper = ink ? '#131313' : '#e6e5e0'
  const pen = ink ? '#f6f5f0' : '#191918'
  const muted = ink ? '#bcbcb8' : '#50504d'
  return {
    startOnLoad: false,
    securityLevel: 'strict',
    look: 'classic',
    theme: 'base',
    fontFamily: '"JetBrains Mono Variable",monospace',
    flowchart: { curve: 'stepAfter', useMaxWidth: false },
    sequence: { useMaxWidth: false, mirrorActors: false },
    themeVariables: {
      darkMode: ink,
      background: paper,
      primaryColor: paper,
      secondaryColor: paper,
      tertiaryColor: paper,
      primaryBorderColor: pen,
      primaryTextColor: pen,
      secondaryTextColor: pen,
      tertiaryTextColor: pen,
      textColor: pen,
      lineColor: muted,
      edgeLabelBackground: paper,
      clusterBkg: paper,
      clusterBorder: muted,
      noteBkgColor: paper,
      noteTextColor: pen,
      noteBorderColor: muted,
      actorBkg: paper,
      actorBorder: pen,
      actorTextColor: pen,
      actorLineColor: muted,
      signalColor: pen,
      signalTextColor: pen,
      labelBoxBkgColor: paper,
      labelTextColor: pen,
    },
  }
}

function Rendered({ code, ink }: { code: string; ink: boolean }) {
  const id = 'drawing' + useId().replace(/\W/g, '')
  const [result, setResult] = useState<{ svg: string } | { error: string }>()
  useEffect(() => {
    let stale = false
    async function render() {
      const { default: mermaid } = await import('mermaid')
      await document.fonts.ready
      if (stale) return
      mermaid.initialize(theme(ink))
      const { svg } = await mermaid.render(id, code)
      if (!stale) setResult({ svg })
    }
    void render().catch((error: unknown) => {
      if (!stale) setResult({ error: String(error) })
    })
    return () => {
      stale = true
    }
  }, [id, code, ink])
  if (!result) return <p role="status">Drawing…</p>
  if ('error' in result) return <p role="alert">{result.error}</p>
  return (
    <div
      className="mermaid-preview"
      tabIndex={0}
      role="region"
      aria-label="Diagram"
      dangerouslySetInnerHTML={{ __html: result.svg }}
    />
  )
}

function Browser({ initial, ink }: { initial: string; ink: boolean }) {
  const [title, select] = useState(initial)
  const [fit, setFit] = useState(true)
  const example = examples.find((item) => item.title === title) ?? examples[0]
  return (
    <>
      <label className="choose-diagram">
        Diagram from the blog ({examples.length})
        <select value={example.title} onChange={(e) => select(e.target.value)}>
          {examples.map((item) => (
            <option key={item.title}>{item.title}</option>
          ))}
        </select>
      </label>
      <Plate
        title={example.title}
        caption={example.description}
        controls={
          <button aria-pressed={!fit} onClick={() => setFit(!fit)}>
            Full size
          </button>
        }
      >
        <div className={fit ? 'fit' : undefined}>
          <Rendered key={example.title + ink} code={example.code} ink={ink} />
        </div>
      </Plate>
      <details>
        <summary>Mermaid source</summary>
        <pre>{example.code}</pre>
      </details>
    </>
  )
}

type Args = { initial: string }
export default {
  title: 'Mermaid/Blog diagrams',
  argTypes: { initial: { control: 'select', options: examples.map((e) => e.title) } },
  render: ({ initial }, context) => (
    <Browser key={initial} initial={initial} ink={context.globals.material === 'ink'} />
  ),
} satisfies Meta<Args>
export const Flowchart: StoryObj<Args> = {
  args: { initial: 'One tab, two destinations' },
}
export const Sequence: StoryObj<Args> = {
  args: { initial: 'Both requests land on the PR build' },
}
export const States: StoryObj<Args> = { args: { initial: 'Payment machine lifecycle' } }
