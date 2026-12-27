import { type XCompetitor, XStage } from '@/api/models/x'
import { XIndicatorNote } from '@/api/models/x-indicators'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { X_COMPARISON_NOTE_CLASS_NAME } from '@/pages/x/components/overview/x-comparison-class-names'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { explainXNotCalculated } from '@/pages/x/utils/x-missing-reason'

type XComparisonReplyProps = {
  competitor: XCompetitor
}

const LACKING_CHECKED_MENTIONS =
  'Faltam menções com a resposta da marca conferida para calcular'

export function XComparisonReply({ competitor }: XComparisonReplyProps) {
  const competitorName = competitor.name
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

  const isNotCalculated = find(rateKey)?.note === XIndicatorNote.NOT_CALCULATED

  return (
    <>
      <XIndicatorValue indicatorKey={rateKey} />
      {!hasRate && isNotCalculated && (
        <p className={X_COMPARISON_NOTE_CLASS_NAME}>
          {explainXNotCalculated(
            'brandReplySearch',
            competitor.stages[XStage.REPUTATION],
            competitor.limits,
            LACKING_CHECKED_MENTIONS,
          )}
        </p>
      )}
    </>
  )
}
