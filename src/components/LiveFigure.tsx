import type { ReactNode } from 'react'

interface Props {
  figure?: string
  caption: string
  label?: string
  children: ReactNode
}

export function LiveFigure({ figure, caption, label, children }: Props) {
  const id = figure && `fig-${figure}`
  return (
    <figure id={id} className="live-figure" aria-label={label}>
      {id && (
        <a className="tab" href={`#${id}`}>
          fig. {figure}
        </a>
      )}
      <div className="not-prose">{children}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
