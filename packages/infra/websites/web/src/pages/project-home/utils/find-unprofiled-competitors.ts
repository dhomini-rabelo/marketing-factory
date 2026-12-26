import { CompetitorApproval, type CompetitorsList } from '@/api/models/competitor'
import type { MarketCompetitorsChapter } from '@/api/models/market-research'

function normalizeName(name: string) {
  return name.trim().toLowerCase()
}

export function findUnprofiledCompetitors(list?: CompetitorsList, profiles?: MarketCompetitorsChapter['profiles']) {
  if (!profiles || list?.approval !== CompetitorApproval.APPROVED) return []

  const profiledNames = new Set(profiles.map((profile) => normalizeName(profile.brand)))

  return list.competitors
    .filter((competitor) => !competitor.incorrect && !profiledNames.has(normalizeName(competitor.name)))
    .map((competitor) => competitor.name)
}
