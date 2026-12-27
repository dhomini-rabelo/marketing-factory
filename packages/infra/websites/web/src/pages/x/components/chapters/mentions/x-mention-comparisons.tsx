import { useState } from 'react'
import { cn } from '@/layout/utils/styles'
import { XSpeakerInterest, type XMention } from '@/api/models/x-competitor'
import {
  X_MENTION_GRID_CLASS_NAME,
  type XMentionGroupProps,
} from '@/pages/x/components/chapters/mentions/x-mention-group'
import { XMentionCard } from '@/pages/x/components/competitor/mentions/x-mention-card'
import {
  countXRivals,
  X_VISIBLE_GROUP_CARDS,
  type XMentionEntry,
} from '@/pages/x/utils/x-mention-groups'

type XMentionComparisonsProps = Pick<
  XMentionGroupProps,
  | 'title'
  | 'showAllLabel'
  | 'entries'
  | 'showsCompany'
  | 'isFocusActive'
  | 'isFocused'
>

const COLUMNS: { title: string; matches: (mention: XMention) => boolean }[] = [
  {
    title: 'Não declarou',
    matches: ({ speaker }) => speaker?.interest === XSpeakerInterest.NONE_DECLARED,
  },
  {
    title: 'Declarou',
    matches: ({ speaker }) =>
      speaker !== null && speaker.interest !== XSpeakerInterest.NONE_DECLARED,
  },
  { title: 'Não conferido', matches: ({ speaker }) => speaker === null },
]

const COLUMN_GRIDS = ['', '', 'md:grid-cols-2', 'md:grid-cols-3']

export function XMentionComparisons({
  title,
  showAllLabel,
  entries,
  showsCompany,
  isFocusActive,
  isFocused,
}: XMentionComparisonsProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const columns = COLUMNS.map((column) => ({
    title: column.title,
    entries: entries.filter((entry) => column.matches(entry.mention)),
  })).filter((column) => column.entries.length > 0)
  const ordered = columns.flatMap((column) => column.entries)
  const visible = new Set(isExpanded ? ordered : ordered.slice(0, X_VISIBLE_GROUP_CARDS))

  if (!isExpanded && ordered.slice(X_VISIBLE_GROUP_CARDS).some(isFocused)) {
    setIsExpanded(true)
  }

  return (
    <section aria-label={title} className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <h4 className="text-[15px] font-bold">
        {title} ({entries.length})
      </h4>
      <XRivalCounts entries={entries} showsCompany={showsCompany} />
      <div className={cn('grid grid-cols-[minmax(0,1fr)] items-start gap-3', COLUMN_GRIDS[columns.length])}>
        {columns.map((column) => (
          <div key={column.title} className="grid grid-cols-[minmax(0,1fr)] content-start gap-2">
            <h5 className="text-[13px] font-semibold text-ink-2">
              {column.title} ({column.entries.length})
            </h5>
            <ul
              aria-label="Menções"
              className={columns.length === 1 ? X_MENTION_GRID_CLASS_NAME : 'grid items-start gap-3'}
            >
              {column.entries
                .filter((entry) => visible.has(entry))
                .map((entry) => (
                  <XMentionCard
                    key={`${entry.competitor.name} ${entry.mention.url}`}
                    mention={entry.mention}
                    competitor={entry.competitor}
                    showsCompany={showsCompany}
                    isFocusTarget={isFocusActive}
                  />
                ))}
            </ul>
          </div>
        ))}
      </div>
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

function XRivalCounts({
  entries,
  showsCompany,
}: {
  entries: XMentionEntry[]
  showsCompany: boolean
}) {
  const companies = [...new Set(entries.map((entry) => entry.competitor.name))]

  return (
    <ul aria-label="Rivais citados" className="grid gap-1 text-[13px]">
      {companies.map((company) => {
        const rivals = countXRivals(
          entries
            .filter((entry) => entry.competitor.name === company)
            .map((entry) => entry.mention),
        )

        return (
          <li key={company}>
            {showsCompany && <strong>{company} · </strong>}
            Rivais citados:{' '}
            {rivals.map(({ rival, count }) => `${rival} (${count})`).join(', ') || 'nenhum'}
          </li>
        )
      })}
    </ul>
  )
}
