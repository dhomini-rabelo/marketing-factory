import { XProfileStatus } from '@/api/models/x-competitor'
import type { XCompetitor } from '@/api/models/x'

export function describeXAccountGap(competitor: XCompetitor | undefined): string | null {
  if (!competitor) {
    return 'Ainda não coletado'
  }

  if (competitor.profile.status === XProfileStatus.NOT_FOUND) {
    return 'Sem conta encontrada'
  }

  if (competitor.profile.status === XProfileStatus.UNAVAILABLE) {
    return 'Conta indisponível'
  }

  return null
}
