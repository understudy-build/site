import type { Study } from '~/lib/studies'
import { Tag } from './Tag'

// Laid out like a large PostCard, but it links out to the study's repo or site.
export function StudyCard({ study }: { study: Study }) {
  const url = new URL(study.url)
  return (
    <a
      href={study.url}
      target="_blank"
      rel="noreferrer"
      aria-label={study.title}
      className="group border-line-strong bg-panel text-fg relative mt-[1.375rem] flex flex-1 flex-col border"
    >
      <div className="absolute top-0 -left-px flex -translate-y-full">
        {study.categories.map((category) => (
          <Tag key={category} category={category} className="tab" />
        ))}
      </div>
      <div className="flex min-h-44 min-w-0 flex-1 flex-col justify-center p-6">
        <h3 className="text-[1.05rem] leading-[1.3] font-bold tracking-[-0.01em]">
          {study.title}
        </h3>
        <p className="text-muted mt-[0.6rem] text-xs leading-[1.6]">
          {study.description}
        </p>
      </div>
      <div className="border-line-strong grid grid-cols-[minmax(0,1fr)_auto] border-t">
        <span className="text-muted truncate px-3.5 py-3 text-[0.7rem]">
          {url.hostname + url.pathname}
        </span>
        <span
          className="border-line group-hover:bg-accent group-hover:text-accent-ink grid place-items-center border-l px-4 transition-colors"
          aria-hidden="true"
        >
          <svg className="size-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </span>
      </div>
    </a>
  )
}
