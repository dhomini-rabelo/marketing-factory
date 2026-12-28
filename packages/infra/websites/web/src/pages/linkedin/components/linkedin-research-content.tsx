import type { Competitor } from '@/api/models/competitor'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import type { useLinkedinCompetitorsFullData } from '@/layout/hooks/api/use-linkedin-competitors-full-data'
import { ChannelError } from '@/pages/channel/components/channel-error'
import { AnalysisSection } from '@/pages/linkedin/components/analysis/analysis-section'
import { AnalysisTopNav } from '@/pages/linkedin/components/analysis/analysis-top-nav'
import { CompetitorsSection } from '@/pages/linkedin/components/competitors-section'
import { LinkedinPostsNotSaved } from '@/pages/linkedin/components/linkedin-posts-not-saved'
import { buildCompetitorEntries } from '@/pages/linkedin/utils/competitor-entries'
import { buildResearchStatus } from '@/pages/linkedin/utils/research-status'

type LinkedinResearchContentProps = {
  analysis: UseLinkedinAnalysisDataResult
  approved: Competitor[]
  collection: ReturnType<typeof useLinkedinCompetitorsFullData>
  failure: { hasError: boolean; isRetrying: boolean }
  onRetry: () => void
}

export function LinkedinResearchContent({ analysis, approved, collection, failure, onRetry }: LinkedinResearchContentProps) {
  const entries = buildCompetitorEntries(approved, collection.state.competitors)
  const researchStatus = buildResearchStatus(approved, collection.state.competitors)

  return (
    <div className="mt-5 grid grid-cols-[minmax(0,1fr)] content-start gap-5">
      <AnalysisTopNav analysis={analysis} />
      <AnalysisSection
        analysis={analysis}
        approvedCount={researchStatus.approvedTotal}
        latestCollectedAt={researchStatus.latestCollectedAt}
      />
      {entries.length > 0 && (
        <CompetitorsSection
          entries={entries}
          hasError={collection.state.hasError}
          isRetrying={collection.state.isRetrying}
          onRetry={onRetry}
        />
      )}
      {entries.length === 0 &&
        (failure.hasError ? (
          <ChannelError onRetry={onRetry} isRetrying={failure.isRetrying} />
        ) : (
          <LinkedinPostsNotSaved />
        ))}
    </div>
  )
}
