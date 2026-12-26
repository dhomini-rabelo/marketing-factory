import { DangerErrors, DomainError } from '@domain/base'
import { Competitor, normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'

export function validateKnownCompetitors(names: string[], competitors: Competitor[]): void {
  const knownNames = new Set(competitors.map(({ props }) => normalizeCompetitorName(props.name)))
  const unknownNames = [...new Set(names.filter((name) => !knownNames.has(normalizeCompetitorName(name))))]

  if (unknownNames.length > 0) {
    throw new DomainError({
      code: 'COMPETITOR_NOT_FOUND',
      errorType: DangerErrors.NOT_FOUND,
      variables: [unknownNames.join(', '), competitors.map(({ props }) => props.name).join(', ')],
    })
  }
}
