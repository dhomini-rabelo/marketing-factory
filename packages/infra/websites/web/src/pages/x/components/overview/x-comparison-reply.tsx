import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

type XComparisonReplyProps = {
  competitorName: string
}

export function XComparisonReply({ competitorName }: XComparisonReplyProps) {
  const { indicators } = useXRound()
  const rateKey = buildXCompetitorKey(competitorName, 'mentions/replyRate/all')
  const repliedKey = buildXCompetitorKey(competitorName, 'mentions/brandResponse/replied')
  const find = (key: string) => indicators?.indicators.find((item) => item.key === key)
  const hasRate = (find(rateKey)?.value ?? null) !== null

  if (!hasRate && (find(repliedKey)?.value ?? 0) > 0) {
    return (
      <>
        <XIndicatorValue indicatorKey={repliedKey} /> respondidas
      </>
    )
  }

  return <XIndicatorValue indicatorKey={rateKey} />
}
