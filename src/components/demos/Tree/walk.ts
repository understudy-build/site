import type { Point } from '@understudy-build/figure'

export interface Node {
  name: string
  at: Point
  children: Node[]
}

const root: Node = {
  name: 'A',
  at: [260, 46],
  children: [
    {
      name: 'B',
      at: [150, 140],
      children: [
        { name: 'D', at: [95, 234], children: [] },
        { name: 'E', at: [205, 234], children: [] },
      ],
    },
    {
      name: 'C',
      at: [370, 140],
      children: [
        { name: 'F', at: [315, 234], children: [] },
        { name: 'G', at: [425, 234], children: [] },
      ],
    },
  ],
}

function* depthFirst(node: Node): Generator<Node> {
  yield node
  for (const child of node.children) yield* depthFirst(child)
}

function* breadthFirst(node: Node): Generator<Node> {
  const queue = [node]
  while (queue.length) {
    const current = queue.shift()!
    yield current
    queue.push(...current.children)
  }
}

export const nodes = [...breadthFirst(root)]
export const levels = [...new Set(nodes.map(({ at }) => at[1]))]

export const traversals = [
  { title: 'Depth first', short: 'DFS', order: [...depthFirst(root)] },
  { title: 'Breadth first', short: 'BFS', order: nodes },
]
