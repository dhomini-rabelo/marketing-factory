import type { XCompetitor } from '@/api/models/x'
import type { XLinkPlacement } from '@/api/models/x-competitor'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { countXPlacement } from '@/pages/x/utils/x-groups'

type XPlacementCountProps = {
  competitor: XCompetitor
  placement: XLinkPlacement
}

export function XPlacementCount({ competitor, placement }: XPlacementCountProps) {
  const { indicators } = useXRound()
  const key = buildXCompetitorKey(competitor.name, `group/placement/${placement}/posts`)

  if (indicators?.indicators.some((item) => item.key === key)) {
    return <XIndicatorValue indicatorKey={key} />
  }

  return <span>{countXPlacement(competitor.posts, placement)}</span>
}
