import { XCollectionEntryDetails } from '@/pages/x/components/overview/x-collection-entry'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { summarizeXCollection } from '@/pages/x/utils/x-collection'

export function XCollectionAbout() {
  const { round } = useXRound()
  const { postsSeen, competitorPosts, signals, entries } = summarizeXCollection(round)
  const totals = [
    { label: 'posts vistos', value: postsSeen },
    { label: 'posts de concorrentes gravados', value: competitorPosts },
    { label: 'sinais gravados', value: signals },
    { label: 'documentos gravados', value: entries.length },
  ]

  return (
    <XOverviewSection title="Sobre esta coleta">
      <dl className="flex flex-wrap gap-x-5 gap-y-1.5">
        {totals.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs text-ink-2">{label}</dt>
            <dd className="font-bold">{formatXCount(value)}</dd>
          </div>
        ))}
      </dl>
      {entries.length > 0 && (
        <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
          {entries.map((entry) => (
            <XCollectionEntryDetails key={entry.label} entry={entry} />
          ))}
        </div>
      )}
    </XOverviewSection>
  )
}
