import { useState } from 'react'
import type { ResearchMaterialListItem } from '@/api/models/research-material'
import { ExternalLink } from '@/layout/components/common/external-link'
import { ResearchMaterialContent } from '@/layout/components/research/research-material-content'

export function ResearchMaterialItem({ item }: { item: ResearchMaterialListItem }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <li className="grid grid-cols-[minmax(0,1fr)] gap-1.5 border-t border-line py-2 text-[13.5px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <button
          type="button"
          aria-expanded={isOpen}
          className="min-w-0 text-left font-semibold"
          onClick={() => setIsOpen((current) => !current)}
        >
          {item.title ?? item.itemKey}
          <span aria-hidden="true" className="ml-1 text-brand">
            {isOpen ? '▾' : '▸'}
          </span>
        </button>
        {item.link ? (
          <ExternalLink href={item.link}>abrir publicação</ExternalLink>
        ) : (
          <span className="text-ink-3">sem link na origem</span>
        )}
      </div>
      {isOpen && <ResearchMaterialContent item={item} />}
    </li>
  )
}
