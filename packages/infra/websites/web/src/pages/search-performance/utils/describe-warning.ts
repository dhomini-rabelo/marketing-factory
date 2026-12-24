import { SearchSnapshotWarningCheck, type SearchSnapshotWarning, type SearchSnapshotWarningList } from '@/api/models/search-snapshot'

const WARNING_LIST_LABELS: Record<SearchSnapshotWarningList, string> = {
  totals: 'totais',
  queries: 'consultas',
  pages: 'páginas',
}

export function describeWarning(warning: SearchSnapshotWarning): string {
  const { check, list, rows, reasonsSum, notIndexed, previousProperty, property } = warning

  if (check === SearchSnapshotWarningCheck.CTR_MISMATCH && rows !== undefined && list) {
    return `O CTR de ${rows} linha(s) de ${WARNING_LIST_LABELS[list]} não bate com cliques ÷ impressões`
  }
  if (check === SearchSnapshotWarningCheck.REASONS_SUM && reasonsSum !== undefined && notIndexed !== undefined) {
    return `Os motivos somam ${reasonsSum} páginas, mas o total de não indexadas é ${notIndexed}`
  }
  if (check === SearchSnapshotWarningCheck.PROPERTY_CHANGED && previousProperty && property) {
    return `A propriedade mudou de ${previousProperty} para ${property}: os números deixam de ser comparáveis com o retrato anterior`
  }
  return warning.message
}
