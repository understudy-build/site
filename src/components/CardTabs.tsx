import type { CategoryName } from '~/lib/categories'
import { Tag } from './Tag'

interface CardTabsProps {
  categories: readonly CategoryName[]
  badge?: string
}

export function CardTabs({ categories, badge }: CardTabsProps) {
  return (
    <div className="relative -mb-px flex max-w-full shrink-0 self-start">
      {badge && (
        <span className="tab border-accent bg-accent text-accent-ink shrink-0">
          {badge}
        </span>
      )}
      {categories.length > 0 && (
        <div className="tab min-w-0 gap-x-4">
          {categories.map((category) => (
            <Tag key={category} category={category} className="min-w-0" />
          ))}
        </div>
      )}
    </div>
  )
}
