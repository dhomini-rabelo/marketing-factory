import { CompetitorApproval, type CompetitorsList } from '@/api/models/competitor'
import { listApprovedCompetitorNames } from '@/layout/utils/research/list-approved-competitor-names'

export function getResearchLockReason(list: CompetitorsList): string | null {
  if (list.approval !== CompetitorApproval.APPROVED) return 'Aprove a lista de concorrentes para liberar a pesquisa.'
  if (listApprovedCompetitorNames(list).length === 0) {
    return 'A lista aprovada não tem nenhum concorrente para pesquisar.'
  }

  return null
}
