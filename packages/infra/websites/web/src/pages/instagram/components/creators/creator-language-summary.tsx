import type { InstagramLanguage } from '@/api/models/instagram'
import { CreatorConnectionSplit } from '@/pages/instagram/components/creators/creator-connection-split'
import { useCollectionCreators } from '@/pages/instagram/hooks/use-collection-creators'
import {
  describeSummaryComparison,
  describeSummaryConnections,
  describeSummaryHeading,
  describeSummaryResult,
  describeSummaryTotal,
  describeSummaryViews,
} from '@/pages/instagram/utils/creator-summary-labels'

type CreatorLanguageSummaryProps = {
  language: InstagramLanguage
}

export function CreatorLanguageSummary({ language }: CreatorLanguageSummaryProps) {
  const { state } = useCollectionCreators()
  const summary = state.data?.summary.find((entry) => entry.language === language)

  if (!summary) return null

  return (
    <section
      aria-label={describeSummaryHeading(language)}
      className="grid min-w-0 gap-0.5 break-words text-[12.5px] text-ink-2"
    >
      <h4 className="text-[13.5px] font-bold text-ink">{describeSummaryHeading(language)}</h4>
      <p className="font-semibold">{describeSummaryTotal(summary)}</p>
      {summary.total > 0 && (
        <>
          <p>{describeSummaryViews(summary)}</p>
          <p>{describeSummaryResult(summary)}</p>
          <p>{describeSummaryComparison(summary)}</p>
          <p>{describeSummaryConnections(summary)}</p>
          <CreatorConnectionSplit language={language} />
        </>
      )}
    </section>
  )
}
