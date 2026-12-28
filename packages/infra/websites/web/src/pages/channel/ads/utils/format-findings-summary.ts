import { formatDate } from '@/pages/project/utils/format-date'
import type { FindingsByAspect } from '@/pages/channel/utils/group-findings-by-aspect'

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function formatFindingsSummary(recordedAt: string, findingsByAspect: FindingsByAspect): string[] {
  const { findingsCount, factsCount, hypothesesCount, competitorsWithFinding, activeCompetitorsCount } = findingsByAspect
  const competitors = pluralize(activeCompetitorsCount, 'concorrente', 'concorrentes')

  return [
    `Análise gravada em ${formatDate(recordedAt)}`,
    ...(activeCompetitorsCount > 0 ? [`${competitorsWithFinding} de ${competitors} com achado`] : []),
    `${pluralize(findingsCount, 'achado', 'achados')} · ${pluralize(factsCount, 'fato', 'fatos')}, ${pluralize(hypothesesCount, 'hipótese', 'hipóteses')}`,
  ]
}
