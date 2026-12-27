import { type XCompetitor, XStage } from '@/api/models/x'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { X_COMPARISON_NOTE_CLASS_NAME } from '@/pages/x/components/overview/x-comparison-class-names'
import { describeXStageGap } from '@/pages/x/utils/x-comparison'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { hasXPeople } from '@/pages/x/utils/x-people'

type XComparisonPeopleProps = {
  competitor: XCompetitor
}

export function XComparisonPeople({ competitor }: XComparisonPeopleProps) {
  const gap = describeXStageGap(competitor.stages[XStage.PEOPLE])

  if (gap && !hasXPeople(competitor)) {
    return <span className="text-ink-2">{gap}</span>
  }

  return (
    <>
      <XIndicatorValue indicatorKey={buildXCompetitorKey(competitor.name, 'people/active')} />
      {gap && <p className={X_COMPARISON_NOTE_CLASS_NAME}>{gap}</p>}
    </>
  )
}
