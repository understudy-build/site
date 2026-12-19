import rehypeMermaid from 'rehype-mermaid'

// Mermaid's own dark theme is all grays. These variables give nodes the blog's
// dark accent, like the lavender of its default light theme, and keep subgraphs
// and notes in the page's grays so they sit behind the nodes.
const DARK = {
  darkMode: true,
  background: '#1c1c1c',
  primaryColor: '#2a2350',
  primaryTextColor: '#ececea',
  primaryBorderColor: '#896cff',
  secondaryColor: '#33333a',
  tertiaryColor: '#212121',
  lineColor: '#a6a6a1',
  textColor: '#ececea',
  edgeLabelBackground: '#333333',
  noteBkgColor: '#2a2a2a',
  noteTextColor: '#ececea',
  noteBorderColor: '#5c5c5c',
  clusterBkg: '#212121',
  clusterBorder: '#4b4b4b',
}

export default function mermaid(options) {
  const light = rehypeMermaid({ ...options, prefix: 'mermaid-light' })
  const dark = rehypeMermaid({
    ...options,
    prefix: 'mermaid-dark',
    mermaidConfig: { ...options.mermaidConfig, theme: 'base', themeVariables: DARK },
  })

  return async (tree, file) => {
    const darkTree = structuredClone(tree)
    await Promise.all([light(tree, file), dark(darkTree, file)])
    pair(tree, darkTree)
  }
}

function pair(light, dark) {
  light.children?.forEach((child, index) => {
    if (
      child.type === 'element' &&
      child.tagName === 'svg' &&
      child.properties.id?.startsWith('mermaid-light-')
    ) {
      light.children[index] = diagram(child, dark.children[index])
    } else {
      pair(child, dark.children[index])
    }
  })
}

function diagram(light, dark) {
  // CSS fits the drawing to the article until the reader requests its intrinsic width.
  for (const svg of [light, dark]) {
    svg.properties.width = svg.properties.viewBox.split(' ')[2]
  }
  return {
    type: 'element',
    tagName: 'div',
    properties: {
      className: ['mermaid'],
      role: 'region',
      tabIndex: 0,
      ariaLabel: 'Diagram',
    },
    children: [light, dark],
  }
}
