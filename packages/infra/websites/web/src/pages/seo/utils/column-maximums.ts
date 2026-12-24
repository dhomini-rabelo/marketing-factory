import type { MetricCompetitor, OverviewColumn } from '@/pages/seo/utils/overview-columns'
import { readProfileNumber } from '@/pages/seo/utils/seo-profile'

export function findColumnMaximums(
  competitors: MetricCompetitor[],
  columns: OverviewColumn[],
): Record<string, number> {
  const maximums: Record<string, number> = {}
  for (const column of columns) {
    const values = competitors.flatMap((competitor) => {
      const value = readProfileNumber(competitor.profile, column.metricKey)
      return value === null ? [] : [value]
    })
    maximums[column.id] = values.length > 0 ? Math.max(...values) : 0
  }
  return maximums
}
