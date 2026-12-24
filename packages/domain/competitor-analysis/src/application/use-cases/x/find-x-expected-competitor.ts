import { DangerErrors, DomainError } from '@domain/base'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  XExpectedCompetitor,
  XRound,
} from '@domain/competitor-analysis/enterprise/entities/x-round'

export function findXExpectedCompetitor(round: XRound, name: string): XExpectedCompetitor {
  const normalizedName = normalizeCompetitorName(name)
  const competitor = round.props.expectedCompetitors.find(
    (item) => item.normalizedName === normalizedName,
  )

  if (!competitor) {
    throw new DomainError({ code: 'COMPETITOR_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
  }

  return competitor
}
