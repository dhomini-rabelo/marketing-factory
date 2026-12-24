import type { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import type { XExpectedCompetitor } from '@domain/competitor-analysis/enterprise/entities/x-round'

export function orderXCompetitors(
  expectedCompetitors: XExpectedCompetitor[],
  competitors: XCompetitorData[],
): XCompetitorData[] {
  return expectedCompetitors.flatMap((expected) => {
    const saved = competitors.find(
      (competitor) => competitor.props.normalizedName === expected.normalizedName,
    )

    return saved ? [saved] : []
  })
}
