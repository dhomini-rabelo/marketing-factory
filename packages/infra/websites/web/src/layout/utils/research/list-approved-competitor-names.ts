import { CompetitorApproval, type CompetitorsList } from '@/api/models/competitor'

export function listApprovedCompetitorNames(list: CompetitorsList): string[] {
  if (list.approval !== CompetitorApproval.APPROVED) return []

  return list.competitors.filter((competitor) => !competitor.incorrect).map((competitor) => competitor.name)
}
