import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { useState, type ReactNode } from 'react'
import { XMentionCard } from '@/pages/x/components/competitor/mentions/x-mention-card'
import {
  listXMentionTopicBlocks,
  X_VISIBLE_GROUP_CARDS,
  type XMentionEntry,
} from '@/pages/x/utils/x-mention-groups'

export const X_MENTION_GRID_CLASS_NAME =
  'grid gap-3 md:grid-cols-2 md:[&>li:last-child:nth-child(odd)]:col-span-2'

export type XMentionGroupProps = {
  title: string
  showAllLabel: string
  entries: XMentionEntry[]
  isByTopic: boolean
  selectedTopic: string
  showsCompany: boolean
  isFocusActive: boolean
  isFocused: (entry: XMentionEntry) => boolean
  emptyText?: string
  children?: ReactNode
  renderCardContent?: (entry: XMentionEntry) => ReactNode
}

export function XMentionGroupSection({
  title,
  showAllLabel,
  entries,
  isByTopic,
  selectedTopic,
  showsCompany,
  isFocusActive,
  isFocused,
  emptyText,
  children,
  renderCardContent,
}: XMentionGroupProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const blocks = isByTopic
    ? listXMentionTopicBlocks(entries, selectedTopic)
    : [{ topic: null, total: entries.length, entries }]
  const ordered = blocks.flatMap((block) => block.entries)
  const visible = new Set(isExpanded ? ordered : ordered.slice(0, X_VISIBLE_GROUP_CARDS))

  if (!isExpanded && ordered.slice(X_VISIBLE_GROUP_CARDS).some(isFocused)) {
    setIsExpanded(true)
  }

  return (
    <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <h4 className="text-[15px] font-bold">
        {entries.length > 0 || emptyText ? `${title} (${entries.length})` : title}
      </h4>
      {children}
      {entries.length === 0 && emptyText && <p className={X_EMPTY_CARD_CLASS_NAME}>{emptyText}</p>}
      {blocks.map((block) => {
        const cards = block.entries.filter((entry) => visible.has(entry))

        if (cards.length === 0) {
          return null
        }

        return (
          <div key={block.topic ?? ''} className="grid grid-cols-[minmax(0,1fr)] gap-2">
            {block.topic !== null && (
              <h5 className="text-[13px] font-semibold text-ink-2">
                {block.topic} ({block.total})
              </h5>
            )}
            <ul aria-label="Menções" className={X_MENTION_GRID_CLASS_NAME}>
              {cards.map((entry) => (
                <XMentionCard
                  key={`${entry.competitor.name} ${entry.mention.url}`}
                  mention={entry.mention}
                  competitor={entry.competitor}
                  showsCompany={showsCompany}
                  isFocusTarget={isFocusActive}
                >
                  {renderCardContent?.(entry)}
                </XMentionCard>
              ))}
            </ul>
          </div>
        )
      })}
      {visible.size < ordered.length && (
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="justify-self-start font-semibold text-brand underline"
        >
          {showAllLabel}
        </button>
      )}
    </section>
  )
}
