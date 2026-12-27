import { useState } from 'react'
import { useParams } from 'react-router'
import type { InstagramCollectionSummary } from '@/api/models/instagram'
import { useInstagramCollectionsData } from '@/layout/hooks/api/use-instagram-collections-data'
import { cn } from '@/layout/utils/styles'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { COLLECTION_STATUS_LABELS } from '@/pages/instagram/utils/collection-labels'
import { formatDate } from '@/pages/instagram/utils/format'

function describeCollection(collection: InstagramCollectionSummary): string {
  return `Coleta de ${formatDate(collection.startedAt)}${collection.isLatest ? ' · a última' : ''}`
}

export function CollectionPicker() {
  const { projectId = '' } = useParams()
  const collections = useInstagramCollectionsData(projectId).state.data ?? []
  const { state, actions } = useInstagramCollectionId()
  const [isOpen, setIsOpen] = useState(false)
  const selected = collections.find((collection) => collection.id === state.collectionId)

  function handleToggle() {
    setIsOpen((current) => !current)
  }

  function handleSelect(collectionId: string) {
    actions.setCollectionId(collectionId)
    setIsOpen(false)
  }

  if (!selected) return null

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex min-w-[270px] items-center justify-between gap-3 rounded-2 bg-card px-3 py-1.5 text-left shadow-1"
        onClick={handleToggle}
      >
        <b>{describeCollection(selected)}</b>
        <span className="text-xs text-ink-2">{COLLECTION_STATUS_LABELS[selected.status]}</span>
      </button>
      {isOpen && (
        <ul
          role="listbox"
          aria-label="Coletas por data"
          className="absolute z-30 mt-1 w-full rounded-2 bg-card p-1 shadow-2"
        >
          {collections.map((collection) => (
            <li
              key={collection.id}
              role="option"
              aria-selected={collection.id === selected.id}
              tabIndex={0}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-2 rounded-1 px-2 py-1.5 text-sm hover:bg-hover',
                collection.id === selected.id && 'bg-brand-soft',
              )}
              onClick={() => handleSelect(collection.id)}
              onKeyDown={(event) => event.key === 'Enter' && handleSelect(collection.id)}
            >
              <span className="font-semibold">{describeCollection(collection)}</span>
              <span className="text-ink-2">{COLLECTION_STATUS_LABELS[collection.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
