import type { XCompetitor } from '@/api/models/x'
import { useXCompetitorData } from '@/layout/hooks/api/use-x-competitor-data'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

type XComparisonFollowersProps = {
  competitor: XCompetitor
}

export function XComparisonFollowers({ competitor }: XComparisonFollowersProps) {
  const { projectId, indicators } = useXRound()
  const previousRoundId = indicators?.previousRoundId ?? null
  const previous = useXCompetitorData({
    projectId,
    roundId: previousRoundId ?? '',
    competitorName: competitor.name,
    enabled: previousRoundId !== null,
  })
  const isApproximate = competitor.profile.countsApproximate
  const wasApproximate = previous.state.data?.profile.countsApproximate

  return (
    <XIndicatorValue
      indicatorKey={buildXCompetitorKey(competitor.name, 'followers')}
      showChange
      isApproximate={isApproximate}
      isChangeApproximate={isApproximate || wasApproximate}
    />
  )
}
