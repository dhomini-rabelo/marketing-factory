import type { Competitor } from '@/api/models/competitor'
import type { UseLinkedinAnalysisDataResult } from '@/layout/hooks/api/use-linkedin-analysis-data'
import type { useLinkedinCompetitorsFullData } from '@/layout/hooks/api/use-linkedin-competitors-full-data'
import { ChannelError } from '@/pages/channel/components/channel-error'
import { AnalysisSection } from '@/pages/channel/linkedin/components/analysis/analysis-section'
import { AnalysisTopNav } from '@/pages/channel/linkedin/components/analysis/analysis-top-nav'
import { CompetitorsSection } from '@/pages/channel/linkedin/components/competitors-section'
import { LinkedinPostsNotSaved } from '@/pages/channel/linkedin/components/linkedin-posts-not-saved'
import { buildCompetitorEntries } from '@/pages/channel/linkedin/utils/competitor-entries'
import { buildResearchStatus } from '@/pages/channel/linkedin/utils/research-status'

type LinkedinResearchContentProps = {
  analysis: UseLinkedinAnalysisDataResult
  approved: Competitor[]
  collection: ReturnType<typeof useLinkedinCompetitorsFullData>
  hasError: boolean
  onRetry: () => void
}

export function LinkedinResearchContent({ analysis, approved, collection, hasError, onRetry }: LinkedinResearchContentProps) {
  const entries = buildCompetitorEntries(approved, collection.state.competitors)
  const researchStatus = buildResearchStatus(approved, collection.state.competitors)
  const { isRetrying } = collection.state

  return (
    <>
      <AnalysisTopNav analysis={analysis} />
      <div className="mt-5 grid content-start gap-5">
        <AnalysisSection
          analysis={analysis}
          approvedCount={researchStatus.approvedTotal}
          latestCollectedAt={researchStatus.latestCollectedAt}
        />
        {entries.length > 0 && (
          <CompetitorsSection
            entries={entries}
            hasError={collection.state.hasError}
            isRetrying={isRetrying}
            onRetry={onRetry}
          />
        )}
        {entries.length === 0 &&
          (hasError ? <ChannelError onRetry={onRetry} isRetrying={isRetrying} /> : <LinkedinPostsNotSaved />)}
      </div>
    </>
  )
}
