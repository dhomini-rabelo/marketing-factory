import { useSeoCompetitorsData } from '@/layout/hooks/api/use-seo-competitors-data'
import { useSeoRoundData } from '@/layout/hooks/api/use-seo-round-data'
import { useSeoRoundsData } from '@/layout/hooks/api/use-seo-rounds-data'
import { NoSnapshotNotice } from '@/pages/seo/components/seo-tab/no-snapshot-notice'
import { RecentPostsTable } from '@/pages/seo/components/seo-tab/recent-posts-table'
import { SeoError } from '@/pages/seo/components/seo-error'
import { SeoLoading } from '@/pages/seo/components/seo-loading'
import { LATEST_ROUND } from '@/pages/seo/hooks/use-seo-round-id'
import { selectRecentPosts, RECENT_POSTS_WINDOW_DAYS } from '@/pages/seo/utils/recent-competitor-posts'
import { COMPETITORS_RESEARCH_ANCHOR } from '@/pages/seo/utils/seo-tab-sections'

type RecentCompetitorPostsSectionProps = {
  projectId: string
}

function formatUndatedCount(count: number) {
  return count === 1 ? '1 post sem data ficou de fora' : `${count} posts sem data ficaram de fora`
}

export function RecentCompetitorPostsSection({ projectId }: RecentCompetitorPostsSectionProps) {
  const roundsRequest = useSeoRoundsData(projectId)
  const hasRounds = (roundsRequest.state.data ?? []).length > 0
  const roundRequest = useSeoRoundData({ projectId, roundId: LATEST_ROUND, enabled: hasRounds })
  const round = roundRequest.state.data
  const collectedNames = (round?.competitors ?? []).filter((competitor) => competitor.collected).map((competitor) => competitor.name)
  const competitorsRequest = useSeoCompetitorsData({
    projectId,
    roundId: round?.id ?? LATEST_ROUND,
    competitorNames: collectedNames,
    enabled: round !== undefined,
  })

  function handleRetry() {
    roundsRequest.actions.refetch()
    if (hasRounds) roundRequest.actions.refetch()
    competitorsRequest.actions.refetch()
  }

  const isLoading = roundsRequest.state.isLoading || roundRequest.state.isLoading || competitorsRequest.state.isLoading
  const isError = roundsRequest.state.isError || roundRequest.state.isError || competitorsRequest.state.isError

  if (isLoading) return <SeoLoading />
  if (isError) return <SeoError onRetry={handleRetry} />
  if (!hasRounds) {
    return (
      <NoSnapshotNotice
        text="Ainda não há rodada de SEO."
        href={`#${COMPETITORS_RESEARCH_ANCHOR}`}
        linkLabel="Coletar a rodada em Pesquisa inicial e avançada"
      />
    )
  }
  if (!round) return null

  const { posts, undatedCount } = selectRecentPosts({ competitors: competitorsRequest.state.data, collectedAt: round.collectedAt })

  return (
    <div className="grid gap-2">
      {posts.length === 0 ? (
        <p className="rounded-3 bg-card px-4 py-3 text-[13.5px] text-ink-2 shadow-1">
          Nenhum post dos concorrentes nos {RECENT_POSTS_WINDOW_DAYS} dias antes da coleta da rodada
        </p>
      ) : (
        <RecentPostsTable posts={posts} />
      )}
      {undatedCount > 0 && <p className="text-[13px] text-ink-3">{formatUndatedCount(undatedCount)}</p>}
    </div>
  )
}
