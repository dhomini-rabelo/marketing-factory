import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import type { Competitor, CompetitorRole } from '@/api/models/competitor'
import { normalizeCompetitorName } from '@/layout/utils/competitor-analysis/normalize-competitor-name'

export type CompetitorEntry = {
  key: string
  label: string
  role: CompetitorRole
  data: LinkedinCompetitorHttp
}

export function buildCompetitorEntries(
  approved: Competitor[],
  fetched: LinkedinCompetitorHttp[],
): CompetitorEntry[] {
  return approved
    .filter((competitor) => !competitor.incorrect)
    .flatMap((competitor) => {
      const normalizedName = normalizeCompetitorName(competitor.name)
      const data = fetched.find((item) => item.normalizedName === normalizedName)
      if (!data) return []
      return [{ key: data.normalizedName, label: competitor.name, role: competitor.role, data }]
    })
}
