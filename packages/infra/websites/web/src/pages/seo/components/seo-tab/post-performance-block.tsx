import { API_URL } from '@/core/config'
import { buildSearchSnapshotPrompt } from '@/layout/utils/prompts/build-search-snapshot-prompt'
import { NearTopTenList } from '@/pages/search-performance/components/snapshot/near-top-ten-list'
import { SnapshotError } from '@/pages/search-performance/components/snapshot/snapshot-error'
import { SnapshotLoading } from '@/pages/search-performance/components/snapshot/snapshot-loading'
import { useSelectedSnapshot } from '@/pages/search-performance/hooks/use-selected-snapshot'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import { NoSnapshotNotice } from '@/pages/seo/components/seo-tab/no-snapshot-notice'
import { RecentCompetitorPostsSection } from '@/pages/seo/components/seo-tab/recent-competitor-posts-section'
import { RefreshPagesAnalysis } from '@/pages/seo/components/seo-tab/refresh-pages-analysis'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'
import { SITE_ON_GOOGLE_ANCHOR } from '@/pages/seo/utils/seo-tab-sections'

type PostPerformanceBlockProps = {
  projectId: string
}

function SitePagesPart({ projectId }: PostPerformanceBlockProps) {
  const { state, actions } = useSelectedSnapshot(projectId)
  const { snapshot } = state

  if (state.isLoading) return <SnapshotLoading />
  if (state.isError) return <SnapshotError onRetry={actions.retry} />
  if (state.isEmpty) {
    return (
      <NoSnapshotNotice
        text="Ainda não há retrato do site."
        href={`#${SITE_ON_GOOGLE_ANCHOR}`}
        linkLabel="Gravar o primeiro retrato em Site no Google"
      />
    )
  }
  if (!snapshot) return null

  return (
    <>
      <p className="text-[13px] text-ink-2">
        Período {formatCalendarDate(snapshot.periodStart)} a {formatCalendarDate(snapshot.periodEnd)} · coleta em{' '}
        {formatCalendarDate(snapshot.collectedAt)}
      </p>
      <NearTopTenList kind="pages" rows={snapshot.nearTopTen.pages} totalRows={snapshot.pageCount} />
    </>
  )
}

export function PostPerformanceBlock({ projectId }: PostPerformanceBlockProps) {
  return (
    <SeoBlock
      id="desempenho-dos-posts"
      step="6"
      title="Desempenho dos posts"
      description="Posts publicados recentemente, com os dados por página que o retrato já traz."
    >
      <section aria-label="Páginas do site" className="grid gap-3">
        <h3 className="text-[15px] font-bold">Páginas do site</h3>
        <SitePagesPart projectId={projectId} />
        <RefreshPagesAnalysis promptText={buildSearchSnapshotPrompt({ projectId, apiUrl: API_URL })} />
      </section>
      <section aria-label="Posts recentes dos concorrentes" className="grid gap-3">
        <h3 className="text-[15px] font-bold">Posts recentes dos concorrentes</h3>
        <RecentCompetitorPostsSection projectId={projectId} />
      </section>
    </SeoBlock>
  )
}
